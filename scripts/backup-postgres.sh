#!/usr/bin/env bash
#
# Backup diario de PostgreSQL: dump custom, cifrado, checksum, retención y
# copia externa. Pensado para el VPS (systemd timer) y para el stack local.
#
# Uso:
#   DATABASE_ADMIN_URL=postgres://... scripts/backup-postgres.sh
#
#   # Local con el contenedor de PostgreSQL:
#   BACKUP_PG_CONTAINER=woll_local_postgres_1 PGUSER=postgres PGDATABASE=woll \
#     BACKUP_ALLOW_PLAIN=1 BACKUP_DIR=/tmp/woll-backups \
#     scripts/backup-postgres.sh
#
# Variables principales:
#   DATABASE_ADMIN_URL          URL de pg_dump si está instalado en el host.
#   BACKUP_PG_CONTAINER         Contenedor con pg_dump (podman/docker exec).
#   BACKUP_PG_CMD               Comando completo alternativo (se divide por espacios).
#   BACKUP_DIR                  Directorio local (default: backups/postgres).
#   BACKUP_RETENTION_DAYS       Días a conservar (default: 14).
#   BACKUP_MIN_KEEP             Mínimo de backups a conservar (default: 2).
#   BACKUP_GPG_RECIPIENT        Cifrado asimétrico con esta clave GPG.
#   BACKUP_GPG_PASSPHRASE_FILE  Cifrado simétrico AES256 con este archivo.
#   BACKUP_ALLOW_PLAIN=1        Permite dump sin cifrar (solo desarrollo).
#   BACKUP_OFFSITE_DIR          Copia local externa (otro disco/ruta).
#   BACKUP_OFFSITE_CMD          Comando externo (rclone/rsync) con BACKUP_FILE.
#   BACKUP_ALERT_CMD            Comando de alerta (recibe BACKUP_MESSAGE).
#   BACKUP_MIN_FREE_MB          Espacio mínimo libre (default: 1024).
#
# Sprint 26-G.

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKUP_DIR="${BACKUP_DIR:-backups/postgres}"
RETENTION_DAYS="${BACKUP_RETENTION_DAYS:-14}"
MIN_KEEP="${BACKUP_MIN_KEEP:-2}"
KEEP_LAST="${BACKUP_KEEP_LAST:-0}"
MIN_FREE_MB="${BACKUP_MIN_FREE_MB:-1024}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
BASE="woll-${STAMP}.dump"
TMP="${BACKUP_DIR}/.${BASE}.tmp"
LOCK_FILE="${BACKUP_LOCK_FILE:-/tmp/woll-backup.lock}"
DUMP_ARGS=(--format=custom --compress=9 --no-owner --no-acl)
NOTIFY_CMD="${BACKUP_NOTIFY_CMD:-${ROOT}/deploy/vps/notify-alert.sh}"
STAGE="inicio"
FREE_MB=""
FILE=""
BYTES=""
DELETED=0
COMPLETE=0

redact_command() {
  sed -E \
    -e 's#(postgres(ql)?://[^:[:space:]]+:)[^@[:space:]]+@#\1***@#g' \
    -e 's/((PASSWORD|PASS|SECRET|TOKEN|KEY)[A-Z_]*=)[^[:space:]]+/\1***/g'
}

json_escape() {
  printf '%s' "$1" \
    | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g' \
    | awk 'BEGIN { ORS = "" } { print }' \
    | sed -e ':a' -e 'N' -e '$!ba' -e 's/\n/\\n/g'
}

encryption_label() {
  if [[ -n "${BACKUP_GPG_RECIPIENT:-}" ]]; then
    echo "GPG asimétrico"
  elif [[ -n "${BACKUP_GPG_PASSPHRASE_FILE:-}" ]]; then
    echo "GPG simétrico (AES256)"
  elif [[ "${BACKUP_ALLOW_PLAIN:-0}" == "1" ]]; then
    echo "sin cifrar (desarrollo)"
  else
    echo "sin configurar"
  fi
}

send_alert() {
  # Evita recursión si el propio envío falla.
  trap - ERR
  local title="$1"
  local summary="$2"
  shift 2
  local -a details=("$@")
  local -a notif_args=(--title "$title" --summary "$summary")
  local item
  local log_tail=""

  for item in "${details[@]}"; do
    notif_args+=(--error "$item")
  done
  notif_args+=(
    --context "Host: $(hostname)"
    --context "Fecha UTC: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
    --context "Directorio: ${BACKUP_DIR}"
    --context "Espacio libre: ${FREE_MB:-sin dato} MB (mínimo ${MIN_FREE_MB} MB)"
    --context "Retención: ${RETENTION_DAYS} días; mínimo ${MIN_KEEP}; keep_last ${KEEP_LAST}"
    --context "Cifrado: $(encryption_label)"
    --context "Log: journalctl -u woll-backup.service"
  )
  if [[ -n "$FILE" ]]; then
    notif_args+=(--context "Archivo: ${FILE} (${BYTES:-?} bytes)")
  fi

  if command -v journalctl >/dev/null 2>&1; then
    log_tail="$(journalctl -u woll-backup.service -n 60 --no-pager -o cat 2>/dev/null || true)"
    if [[ -n "$log_tail" ]]; then
      notif_args+=(--log "$log_tail")
    fi
  fi

  # Compatibilidad: un comando externo (logger, webhook local) sigue
  # recibiéndolo todo en BACKUP_MESSAGE. Si apunta al notificador de correo,
  # se omite para no duplicar el aviso.
  local legacy_message="${title}: ${summary} ${details[*]}"
  if [[ -n "${BACKUP_ALERT_CMD:-}" && "$BACKUP_ALERT_CMD" != *notify-alert.sh* ]]; then
    BACKUP_MESSAGE="$legacy_message" bash -c "$BACKUP_ALERT_CMD" || true
  fi

  if [[ -n "${BACKUP_ALERT_WEBHOOK:-}" ]]; then
    curl -fsS -X POST -H "Content-Type: application/json" \
      --data "{\"text\":\"$(json_escape "$legacy_message")\"}" \
      "$BACKUP_ALERT_WEBHOOK" >/dev/null || true
  fi

  if [[ -x "$NOTIFY_CMD" && -f "${ROOT}/.env" ]]; then
    "$NOTIFY_CMD" "${notif_args[@]}" \
      || echo "[backup] no se pudo enviar el correo de alerta" >&2
  elif [[ -x "$NOTIFY_CMD" ]]; then
    echo "[backup] falta ${ROOT}/.env; no se envía correo" >&2
  fi

  return 0
}

on_error() {
  local code=$?
  trap - ERR
  local line="${BASH_LINENO[0]:-?}"
  local cmd
  cmd="$(printf '%s' "${BASH_COMMAND:-desconocido}" | redact_command)"
  rm -f "$TMP" 2>/dev/null || true
  if [[ "$COMPLETE" != "1" && -n "$FILE" ]]; then
    rm -f "$FILE" "${FILE}.sha256" 2>/dev/null || true
    FILE=""
  fi
  echo "[backup] falló (código ${code}) en ${STAGE}: ${cmd}" >&2
  send_alert \
    "Backup falló" \
    "El backup semanal no se completó (código ${code})." \
    "Etapa: ${STAGE}" \
    "Comando: ${cmd}" \
    "Línea: ${line}"
  exit "$code"
}

trap on_error ERR
mkdir -p "$BACKUP_DIR"

exec 9>"$LOCK_FILE"
if ! flock -n 9; then
  echo "[backup] ya hay un backup en ejecución; se omite."
  exit 0
fi

STAGE="verificar espacio"
FREE_MB="$(df -Pk "$BACKUP_DIR" | awk 'NR==2 {print $4}')"
if [[ -n "$FREE_MB" ]] && (( FREE_MB < MIN_FREE_MB )); then
  send_alert \
    "Backup abortado" \
    "No hay espacio suficiente para el backup." \
    "Quedan ${FREE_MB} MB libres en ${BACKUP_DIR}; el mínimo es ${MIN_FREE_MB} MB."
  exit 1
fi

# Comando de dump: host, contenedor o comando explícito.
STAGE="seleccionar pg_dump"
if [[ -n "${BACKUP_PG_CMD:-}" ]]; then
  # shellcheck disable=SC2206
  DUMP_CMD=(${BACKUP_PG_CMD} "${DUMP_ARGS[@]}")
elif command -v pg_dump >/dev/null 2>&1; then
  if [[ -z "${DATABASE_ADMIN_URL:-}" ]]; then
    echo "[backup] falta DATABASE_ADMIN_URL para pg_dump del host." >&2
    send_alert \
      "Backup falló" \
      "No se pudo iniciar el dump." \
      "Falta DATABASE_ADMIN_URL para usar pg_dump del host."
    exit 1
  fi
  DUMP_CMD=(pg_dump "$DATABASE_ADMIN_URL" "${DUMP_ARGS[@]}")
elif command -v podman >/dev/null 2>&1 && [[ -n "${BACKUP_PG_CONTAINER:-}" ]]; then
  DUMP_CMD=(podman exec -i "$BACKUP_PG_CONTAINER" pg_dump \
    -U "${PGUSER:-postgres}" -d "${PGDATABASE:-woll}" "${DUMP_ARGS[@]}")
elif command -v docker >/dev/null 2>&1 && [[ -n "${BACKUP_PG_CONTAINER:-}" ]]; then
  DUMP_CMD=(docker exec -i "$BACKUP_PG_CONTAINER" pg_dump \
    -U "${PGUSER:-postgres}" -d "${PGDATABASE:-woll}" "${DUMP_ARGS[@]}")
else
  echo "[backup] no hay pg_dump ni contenedor configurado (BACKUP_PG_CONTAINER)." >&2
  send_alert \
    "Backup falló" \
    "No se pudo iniciar el dump." \
    "No hay pg_dump instalado ni BACKUP_PG_CONTAINER configurado."
  exit 1
fi

STAGE="generar dump"
echo "[backup] generando dump ${BASE}..."
"${DUMP_CMD[@]}" >"$TMP"

STAGE="verificar tamaño"
SIZE="$(wc -c <"$TMP" | tr -d ' ')"
if [[ "$SIZE" -lt 1024 ]]; then
  echo "[backup] dump demasiado pequeño (${SIZE} bytes)." >&2
  send_alert \
    "Backup falló" \
    "El dump generado es demasiado pequeño y no es confiable." \
    "Tamaño del dump: ${SIZE} bytes (mínimo 1024)."
  exit 1
fi

# Verificación básica del formato custom.
STAGE="verificar formato"
if command -v pg_restore >/dev/null 2>&1; then
  pg_restore --list "$TMP" >/dev/null
elif command -v podman >/dev/null 2>&1 && [[ -n "${BACKUP_PG_CONTAINER:-}" ]]; then
  podman exec -i "$BACKUP_PG_CONTAINER" pg_restore --list <"$TMP" >/dev/null
elif command -v docker >/dev/null 2>&1 && [[ -n "${BACKUP_PG_CONTAINER:-}" ]]; then
  docker exec -i "$BACKUP_PG_CONTAINER" pg_restore --list <"$TMP" >/dev/null
fi

STAGE="cifrar"
FILE=""
if [[ -n "${BACKUP_GPG_RECIPIENT:-}" ]]; then
  FILE="${BACKUP_DIR}/${BASE}.gpg"
  gpg --batch --yes --trust-model always --encrypt \
    --recipient "$BACKUP_GPG_RECIPIENT" --output "$FILE" "$TMP"
elif [[ -n "${BACKUP_GPG_PASSPHRASE_FILE:-}" ]]; then
  FILE="${BACKUP_DIR}/${BASE}.gpg"
  gpg --batch --yes --symmetric --cipher-algo AES256 \
    --passphrase-file "$BACKUP_GPG_PASSPHRASE_FILE" --output "$FILE" "$TMP"
elif [[ "${BACKUP_ALLOW_PLAIN:-0}" == "1" ]]; then
  FILE="${BACKUP_DIR}/${BASE}"
  mv "$TMP" "$FILE"
else
  echo "[backup] define BACKUP_GPG_RECIPIENT o BACKUP_GPG_PASSPHRASE_FILE." >&2
  echo "[backup] (para desarrollo: BACKUP_ALLOW_PLAIN=1)" >&2
  send_alert \
    "Backup falló" \
    "No se pudo cifrar el backup." \
    "Define BACKUP_GPG_RECIPIENT o BACKUP_GPG_PASSPHRASE_FILE; para desarrollo usa BACKUP_ALLOW_PLAIN=1."
  exit 1
fi
rm -f "$TMP"

STAGE="checksum"
(cd "$(dirname "$FILE")" && sha256sum "$(basename "$FILE")" >"$(basename "$FILE").sha256")
BYTES="$(wc -c <"$FILE" | tr -d ' ')"
COMPLETE=1

STAGE="copia externa"
# Copia externa: directorio o comando (rclone/rsync).
if [[ -n "${BACKUP_OFFSITE_DIR:-}" ]]; then
  mkdir -p "$BACKUP_OFFSITE_DIR"
  cp -p "$FILE" "${FILE}.sha256" "$BACKUP_OFFSITE_DIR/"
  (cd "$BACKUP_OFFSITE_DIR" && sha256sum -c "$(basename "$FILE").sha256" >/dev/null)
  echo "[backup] copia externa en ${BACKUP_OFFSITE_DIR}"
elif [[ -n "${BACKUP_OFFSITE_CMD:-}" ]]; then
  BACKUP_FILE="$FILE" BACKUP_SHA256="${FILE}.sha256" \
    bash -c "$BACKUP_OFFSITE_CMD"
  echo "[backup] copia externa por comando"
fi

STAGE="retención"
# Retención: conserva los MIN_KEEP más nuevos y borra los que superan los días.
mapfile -t FILES < <(
  find "$BACKUP_DIR" -maxdepth 1 -type f -name 'woll-*.dump*' ! -name '*.sha256' \
    -printf '%T@ %p\n' | sort -nr | cut -d' ' -f2-
)
DELETED=0
if [[ "$KEEP_LAST" =~ ^[0-9]+$ ]] && (( KEEP_LAST > 0 )); then
  # Retención exacta: conserva solo los N más nuevos (backup semanal).
  for old in "${FILES[@]:KEEP_LAST}"; do
    rm -f "$old" "${old}.sha256"
    DELETED=$((DELETED + 1))
  done
elif (( ${#FILES[@]} > MIN_KEEP )); then
  for old in "${FILES[@]:MIN_KEEP}"; do
    if [[ -n "$(find "$old" -maxdepth 0 -mtime +"$RETENTION_DAYS" -print)" ]]; then
      rm -f "$old" "${old}.sha256"
      DELETED=$((DELETED + 1))
    fi
  done
fi

STAGE="finalizar"
echo "[backup] ok file=${FILE} bytes=${BYTES} raw_bytes=${SIZE} retention_deleted=${DELETED}"

# Mantener el lock hasta terminar (fd 9 se cierra al salir).
exit 0
