#!/usr/bin/env node
/**
 * Envía un aviso operativo por correo (backup, ingestas, systemd).
 *
 * Uso:
 *   node scripts/notify-alert.mjs --title "Backup falló" --message "..."
 *
 *   node scripts/notify-alert.mjs \
 *     --title "Ingesta agromet con advertencias" \
 *     --summary "21 estaciones: 18 ok, 2 desactualizadas, 1 con error." \
 *     --error "EMA 8: timeout" \
 *     --warning "EMA 582: dato del 25/11" \
 *     --context "Servicio: woll-ingest@agromet.service" \
 *     --log "$(journalctl -u woll-ingest@agromet.service -n 80)"
 *
 * `--error`, `--warning`, `--context` y `--line` se pueden repetir.
 * El contenido dinámico se redacta antes de enviarse: nunca se incluyen
 * tokens, contraseñas ni URLs con credenciales.
 */
import { sendEmail } from "../server/notifications/index.js";

const args = process.argv.slice(2);

function values(name) {
  const found = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === name && args[i + 1] !== undefined) {
      found.push(args[i + 1]);
    }
  }
  return found;
}

function option(name, fallback = "") {
  const found = values(name);
  return found.length > 0 ? found[found.length - 1] : fallback;
}

const SECRET_RE =
  /\b(token|usuario|user|password|passwd|secret|api[_-]?key|authorization|clave)\b(\s*[=:]\s*)([^\s&"']+)/gi;
const ANSI_ESCAPE = String.fromCharCode(27);
const ANSI_RE = new RegExp(`${ANSI_ESCAPE}\\[[0-9;]*m`, "g");

function redact(value) {
  return String(value ?? "")
    .replace(ANSI_RE, "")
    .replace(/Bearer\s+[A-Za-z0-9._~+/-]+=*/gi, "Bearer ***")
    .replace(SECRET_RE, (_match, key, separator) => `${key}${separator}***`)
    .replace(/(postgres(?:ql)?:\/\/[^:\s]+:)[^@\s]+@/gi, "$1***@");
}

const title = option("--title", "Aviso WOLL Atacama");
const summary = redact(option("--summary"));
const errors = values("--error").map(redact);
const warnings = values("--warning").map(redact);
const context = values("--context").map(redact);
const lines = [...values("--message"), ...values("--line")].map(redact);
const log = redact(option("--log"));

const recipients = String(process.env.OPS_ALERT_EMAIL || "")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

if (recipients.length === 0) {
  console.error("[notify-alert] falta OPS_ALERT_EMAIL");
  process.exit(2);
}

let sent = 0;
for (const to of recipients) {
  try {
    await sendEmail({
      to,
      template: "alert",
      data: { title, summary, errors, warnings, context, lines, log },
    });
    sent += 1;
  } catch (err) {
    console.error("[notify-alert] error:", err?.message || err);
  }
}

if (sent === 0) {
  process.exit(1);
}
console.log(`[notify-alert] enviado a ${sent}/${recipients.length} destinatario(s)`);
