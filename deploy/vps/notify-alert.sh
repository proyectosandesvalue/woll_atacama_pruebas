#!/usr/bin/env bash
# Envía un aviso operativo usando la imagen de la API (nodemailer + SMTP).
#
# Uso:
#   deploy/vps/notify-alert.sh "Título" "Mensaje"
#
#   deploy/vps/notify-alert.sh \
#     --title "Ingesta agromet con advertencias" \
#     --summary "..." \
#     --error "EMA 8: timeout" \
#     --warning "EMA 582: dato desactualizado" \
#     --context "Servicio: woll-ingest@agromet.service" \
#     --log "..."
#
# Lo usan backup-postgres.sh y run-ingest-timer.sh ante fallos o corridas
# parciales. La forma con dos argumentos se mantiene por compatibilidad.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

if [[ "${1:-}" == --* ]]; then
  exec docker compose \
    --project-directory "$ROOT" \
    --env-file "$ROOT/.env" \
    -f "$ROOT/docker-compose.yml" \
    -f "$ROOT/docker-compose.prod.yml" \
    run --rm --no-deps -T --entrypoint node api \
    scripts/notify-alert.mjs "$@"
fi

TITLE="${1:-Aviso WOLL Atacama}"
MESSAGE="${2:-}"

exec docker compose \
  --project-directory "$ROOT" \
  --env-file "$ROOT/.env" \
  -f "$ROOT/docker-compose.yml" \
  -f "$ROOT/docker-compose.prod.yml" \
  run --rm --no-deps -T --entrypoint node api \
  scripts/notify-alert.mjs --title "$TITLE" --message "$MESSAGE"
