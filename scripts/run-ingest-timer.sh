#!/usr/bin/env bash
#
# Ejecuta una ingesta programada dentro del contenedor `ingest`.
#
# Uso:
#   scripts/run-ingest-timer.sh agromet|realtime|redmeteo|daily
#
# - Usa flock por fuente para evitar solapamientos.
# - Espera a que PostgreSQL esté healthy (depends_on del compose).
# - Corre `docker compose run --rm ingest ...`, guarda el log y envía un
#   correo detallado si la corrida queda parcial o fallida.
# - Un aviso parcial se repite como máximo cada
#   WOLL_INGEST_ALERT_COOLDOWN_HOURS horas (default: 24), salvo que cambie el
#   conjunto de errores/advertencias o la corrida pase de parcial a fallida.
#
# Códigos de salida: 0 ok, 2 parcial, 1 fallida.
#
# Sprint 26-J / ajuste de alertas 2026-11.

set -Eeuo pipefail

SOURCE="${1:-}"
case "$SOURCE" in
  agromet|realtime|redmeteo|daily) ;;
  *)
    echo "Uso: $0 agromet|realtime|redmeteo|daily" >&2
    exit 2
    ;;
esac

COMPOSE_DIR="${WOLL_COMPOSE_DIR:-/srv/woll}"
COMPOSE_ENV="${WOLL_ENV_FILE:-.env}"
read -r -a COMPOSE_CMD <<< "${WOLL_COMPOSE_CMD:-docker compose}"
LOCK_FILE="/tmp/woll-ingest-${SOURCE}.lock"
LOG_TAG="woll-ingest-${SOURCE}"
NOTIFY_CMD="${WOLL_NOTIFY_CMD:-${COMPOSE_DIR}/deploy/vps/notify-alert.sh}"
COOLDOWN_H="${WOLL_INGEST_ALERT_COOLDOWN_HOURS:-24}"
[[ "$COOLDOWN_H" =~ ^[0-9]+$ ]] || COOLDOWN_H=24

STATE_DIR="${WOLL_INGEST_STATE_DIR:-${COMPOSE_DIR}/var/ingest}"
if ! mkdir -p "$STATE_DIR" 2>/dev/null; then
  STATE_DIR="${TMPDIR:-/tmp}/woll-ingest-state"
  mkdir -p "$STATE_DIR"
fi
STATE_FILE="${STATE_DIR}/${SOURCE}.state"

cd "$COMPOSE_DIR"

LOG_FILE="$(mktemp "${TMPDIR:-/tmp}/woll-ingest-${SOURCE}.XXXXXX.log")"
cleanup() {
  rm -f "$LOG_FILE"
}
trap cleanup EXIT

exec 9>"$LOCK_FILE"
if ! flock -n 9; then
  echo "[${LOG_TAG}] ya hay una ingesta en ejecución; se omite."
  exit 0
fi

echo "[${LOG_TAG}] inicio $(date -u +%Y-%m-%dT%H:%M:%SZ)"
START="$(date +%s)"

run() {
  echo "[${LOG_TAG}] $*"
  if [[ "${WOLL_INGEST_DRY_RUN:-0}" == "1" ]]; then
    echo "[${LOG_TAG}] dry-run: ${COMPOSE_CMD[*]} --env-file $COMPOSE_ENV --profile tools run --rm ingest $*"
    return 0
  fi
  set +e
  "${COMPOSE_CMD[@]}" --env-file "$COMPOSE_ENV" --profile tools run --rm ingest "$@" 2>&1 \
    | tee -a "$LOG_FILE"
  local rc=${PIPESTATUS[0]}
  set -e
  return "$rc"
}

RC=0
mark_rc() {
  local rc=$1
  if (( rc == 0 )); then
    return 0
  fi
  if (( rc == 2 )); then
    if (( RC != 1 )); then
      RC=2
    fi
  else
    RC=1
  fi
}

case "$SOURCE" in
  agromet)
    run --agromet || mark_rc $?
    ;;
  realtime)
    run --endpoint meteochile:getEmaResumenDiario || mark_rc $?
    run --endpoint meteochile:getDatosRecientesRedEma || mark_rc $?
    ;;
  redmeteo)
    run --endpoint redmeteo:last-data || mark_rc $?
    ;;
  daily)
    run --endpoint meteochile:getEmaResumenDiario || mark_rc $?
    ;;
esac

END="$(date +%s)"
DURATION=$((END - START))

# ── Resumen estructurado emitido por scripts/ingest-run.mjs ─────────────
SUMMARY_LINE=""
STATIONS_LINE=""
TOTAL_LOADED=0
TOTAL_SKIPPED=0
TOTAL_ERRORS=0
TOTAL_ENDPOINTS=0
TOTAL_HOURLY=0

summary_field() {
  local line="$1"
  local key="$2"
  printf '%s\n' "$line" \
    | sed -n "s/.*[[:space:]]${key}=\([^[:space:]]*\).*/\1/p"
}

while IFS= read -r line; do
  [[ -n "$line" ]] || continue
  SUMMARY_LINE="$line"
  value="$(summary_field "$line" loaded)"
  [[ "$value" =~ ^[0-9]+$ ]] && TOTAL_LOADED=$((TOTAL_LOADED + value))
  value="$(summary_field "$line" skipped)"
  [[ "$value" =~ ^[0-9]+$ ]] && TOTAL_SKIPPED=$((TOTAL_SKIPPED + value))
  value="$(summary_field "$line" errors)"
  [[ "$value" =~ ^[0-9]+$ ]] && TOTAL_ERRORS=$((TOTAL_ERRORS + value))
  value="$(summary_field "$line" endpoints)"
  [[ "$value" =~ ^[0-9]+$ ]] && TOTAL_ENDPOINTS=$((TOTAL_ENDPOINTS + value))
  value="$(summary_field "$line" hourly_loaded)"
  [[ "$value" =~ ^[0-9]+$ ]] && TOTAL_HOURLY=$((TOTAL_HOURLY + value))
  if [[ -n "$(summary_field "$line" total)" ]]; then
    STATIONS_LINE="$line"
  fi
done < <(grep -E '^INGEST_SUMMARY ' "$LOG_FILE" || true)

SUMMARY_STATUS=""
if [[ -n "$SUMMARY_LINE" ]]; then
  SUMMARY_STATUS="$(summary_field "$SUMMARY_LINE" status)"
  SUMMARY_SOURCE="$(summary_field "$SUMMARY_LINE" source)"
else
  SUMMARY_SOURCE="$SOURCE"
fi

STATUS="ok"
if (( RC != 0 )); then
  if (( RC == 2 )); then
    STATUS="partial"
  else
    STATUS="failed"
  fi
elif [[ "$SUMMARY_STATUS" == "partial" || "$SUMMARY_STATUS" == "failed" ]]; then
  STATUS="$SUMMARY_STATUS"
fi

FINAL_RC=0
case "$STATUS" in
  partial) FINAL_RC=2 ;;
  failed) FINAL_RC=1 ;;
esac

# ── Errores y advertencias legibles ─────────────────────────────────────
ERRORS=()
WARNINGS=()

while IFS= read -r line; do
  [[ -n "$line" ]] || continue
  level="${line#INGEST_ISSUE level=}"
  level="${level%% *}"
  detail="${line#INGEST_ISSUE level=${level} }"
  station="$(printf '%s\n' "$detail" | sed -n 's/.*station="\([^"]*\)".*/\1/p')"
  message="$(printf '%s\n' "$detail" | sed -n 's/.*message="\([^"]*\)".*/\1/p')"
  [[ -n "$message" ]] || message="$detail"
  label="${station:+${station}: }${message}"
  case "$level" in
    error) ERRORS+=("$label") ;;
    warning) WARNINGS+=("$label") ;;
  esac
done < <(grep -E '^INGEST_ISSUE ' "$LOG_FILE" || true)

if [[ "$STATUS" != "ok" ]] && (( ${#ERRORS[@]} == 0 && ${#WARNINGS[@]} == 0 )); then
  WARNINGS+=(
    "La corrida terminó en estado ${STATUS} sin un detalle legible. Revisa el registro adjunto."
  )
fi

# Firma del conjunto de problemas: si cambia (nueva estación, se recupera,
# aparece un error distinto), se avisa sin esperar el cooldown.
ISSUE_SIGNATURE="$(
  {
    for item in "${ERRORS[@]}"; do printf 'E:%s\n' "$item"; done
    for item in "${WARNINGS[@]}"; do printf 'W:%s\n' "$item"; done
  } | sort | sha256sum | cut -d' ' -f1
)"

if [[ -n "$STATIONS_LINE" ]]; then
  s_total="$(summary_field "$STATIONS_LINE" total)"
  s_ok="$(summary_field "$STATIONS_LINE" ok)"
  s_stale="$(summary_field "$STATIONS_LINE" stale)"
  s_failed="$(summary_field "$STATIONS_LINE" failed)"
  SUMMARY_TEXT="Fuente ${SUMMARY_SOURCE}: estado ${STATUS}; ${s_total} estaciones (${s_ok} ok, ${s_stale} desactualizadas, ${s_failed} con error); ${TOTAL_LOADED} valores cargados; ${TOTAL_HOURLY} filas horarias; ${DURATION}s."
elif [[ -n "$SUMMARY_LINE" ]]; then
  SUMMARY_TEXT="Fuente ${SUMMARY_SOURCE}: estado ${STATUS}; ${TOTAL_ENDPOINTS} endpoint(s); ${TOTAL_LOADED} valores cargados, ${TOTAL_SKIPPED} omitidos, ${TOTAL_HOURLY} filas horarias; ${TOTAL_ERRORS} error(es); ${DURATION}s."
else
  SUMMARY_TEXT="La ingesta terminó con código ${RC} sin un resumen estructurado. Duración: ${DURATION}s."
fi

echo "[${LOG_TAG}] fin ${STATUS} ${DURATION}s (rc=${RC})"
echo "[${LOG_TAG}] ${SUMMARY_TEXT}"

if [[ "${WOLL_INGEST_DRY_RUN:-0}" == "1" ]]; then
  echo "[${LOG_TAG}] dry-run: no se envían avisos ni se actualiza el estado."
  exit 0
fi

# ── Estado y cooldown por fuente ────────────────────────────────────────
previous_status="$(sed -n 's/^status=//p' "$STATE_FILE" 2>/dev/null | tail -1 || true)"
last_alert_epoch="$(sed -n 's/^last_alert_epoch=//p' "$STATE_FILE" 2>/dev/null | tail -1 || true)"
previous_signature="$(sed -n 's/^signature=//p' "$STATE_FILE" 2>/dev/null | tail -1 || true)"
[[ "$last_alert_epoch" =~ ^[0-9]+$ ]] || last_alert_epoch=0
NOW_EPOCH="$(date +%s)"
COOLDOWN_S=$((COOLDOWN_H * 3600))

send_alert() {
  local title="$1"
  local summary="$2"
  local -a notif_args=(--title "$title" --summary "$summary")
  local item

  if (( ${#ERRORS[@]} > 0 )); then
    for item in "${ERRORS[@]}"; do
      notif_args+=(--error "$item")
    done
  fi
  if (( ${#WARNINGS[@]} > 0 )); then
    for item in "${WARNINGS[@]}"; do
      notif_args+=(--warning "$item")
    done
  fi

  notif_args+=(
    --context "Servicio: woll-ingest@${SOURCE}.service"
    --context "Host: $(hostname)"
    --context "Fecha UTC: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
    --context "Duración: ${DURATION}s"
    --context "Código de salida: ${FINAL_RC}"
    --context "Log: journalctl -u woll-ingest@${SOURCE}.service"
    --log "$(tail -n 100 "$LOG_FILE")"
  )

  if [[ -x "$NOTIFY_CMD" ]]; then
    "$NOTIFY_CMD" "${notif_args[@]}" \
      || echo "[${LOG_TAG}] no se pudo enviar el aviso por correo" >&2
  else
    echo "[${LOG_TAG}] notificador no ejecutable: ${NOTIFY_CMD}" >&2
  fi
}

case "$STATUS" in
  ok)
    if [[ "$previous_status" == "partial" || "$previous_status" == "failed" ]]; then
      ERRORS=()
      WARNINGS=()
      send_alert \
        "Ingesta ${SOURCE} recuperada" \
        "La ingesta volvió a completarse sin errores ni advertencias. ${SUMMARY_TEXT}"
    fi
    ;;
  partial|failed)
    should_notify=0
    reason=""
    if (( NOW_EPOCH - last_alert_epoch >= COOLDOWN_S )); then
      should_notify=1
      reason="cooldown vencido"
    fi
    if [[ -n "$previous_signature" && "$ISSUE_SIGNATURE" != "$previous_signature" ]]; then
      should_notify=1
      reason="cambió el conjunto de problemas"
    fi
    if [[ "$STATUS" == "failed" && "$previous_status" != "failed" ]]; then
      should_notify=1
      reason="pasó a fallida"
    fi

    if (( should_notify == 1 )); then
      if [[ "$STATUS" == "partial" ]]; then
        title="Ingesta ${SOURCE} con advertencias"
      else
        title="Ingesta ${SOURCE} falló"
      fi
      send_alert "$title" "$SUMMARY_TEXT"
      last_alert_epoch="$NOW_EPOCH"
      echo "[${LOG_TAG}] aviso enviado (${reason:-primer aviso})."
    else
      remaining=$((COOLDOWN_S - (NOW_EPOCH - last_alert_epoch)))
      echo "[${LOG_TAG}] aviso silenciado por cooldown; próximo en ~$(((remaining + 3599) / 3600)) h."
    fi
    ;;
esac

{
  echo "status=${STATUS}"
  echo "last_alert_epoch=${last_alert_epoch}"
  echo "signature=${ISSUE_SIGNATURE}"
  echo "updated_at=$(date -u +%Y-%m-%dT%H:%M:%SZ)"
} >"${STATE_FILE}.tmp.$$"
mv "${STATE_FILE}.tmp.$$" "$STATE_FILE"

exit "$FINAL_RC"
