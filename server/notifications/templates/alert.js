import { escapeHtml, layout } from "../render.js";

const LIMITS = {
  errors: 20,
  warnings: 20,
  context: 15,
  lines: 20,
  logLines: 80,
  logChars: 12_000,
  itemChars: 600,
};

const ANSI_ESCAPE = String.fromCharCode(27);
const ANSI_RE = new RegExp(`${ANSI_ESCAPE}\\[[0-9;]*m`, "g");

function stripAnsi(value) {
  return String(value ?? "").replace(ANSI_RE, "");
}

function normalizeList(value, limit) {
  const items = Array.isArray(value) ? value : value ? [value] : [];
  return items
    .map((item) => String(item ?? "").trim())
    .filter(Boolean)
    .slice(0, limit)
    .map((item) =>
      item.length > LIMITS.itemChars
        ? `${item.slice(0, LIMITS.itemChars)}…`
        : item
    );
}

function cleanLog(value) {
  const raw = stripAnsi(value).replace(/\r\n/g, "\n");
  if (!raw.trim()) return "";

  let lines = raw.split("\n");
  if (lines.length > LIMITS.logLines) {
    lines = lines.slice(-LIMITS.logLines);
  }
  let text = lines.join("\n");
  if (text.length > LIMITS.logChars) {
    text = `…\n${text.slice(-LIMITS.logChars)}`;
  }
  return text;
}

function textSection(title, items) {
  if (items.length === 0) return "";
  return `${title}\n${items.map((item) => `- ${item}`).join("\n")}`;
}

function htmlSection(title, items) {
  if (items.length === 0) return "";
  return [
    `<h3 style="font-size:14px;margin:18px 0 6px">${escapeHtml(title)}</h3>`,
    `<ul style="margin:0;padding-left:20px">`,
    items.map((item) => `<li>${escapeHtml(item)}</li>`).join(""),
    `</ul>`,
  ].join("");
}

/**
 * Alerta operativa (ops-check, backup, certificado, ingestas).
 *
 * `lines` se mantiene por compatibilidad; las secciones nuevas permiten que el
 * admin vea de un vistazo qué pasó, qué falló, qué advirtió y en qué contexto.
 *
 * @param {{
 *   title: string,
 *   summary?: string,
 *   errors?: string[],
 *   warnings?: string[],
 *   context?: string[],
 *   lines?: string[],
 *   log?: string,
 *   appName?: string
 * }} data
 * @returns {{ subject: string, text: string, html: string }}
 */
export function alertTemplate({
  title,
  summary = "",
  errors = [],
  warnings = [],
  context = [],
  lines = [],
  log = "",
  appName = "WOLL Atacama",
}) {
  const subject = `[${appName}] ${title}`;
  const summaryText = String(summary ?? "").trim();
  const errorItems = normalizeList(errors, LIMITS.errors);
  const warningItems = normalizeList(warnings, LIMITS.warnings);
  const contextItems = normalizeList(context, LIMITS.context);
  const detailItems = normalizeList(lines, LIMITS.lines);
  const logText = cleanLog(log);

  const textParts = [title];
  if (summaryText) textParts.push(`Resumen\n${summaryText}`);
  textParts.push(
    textSection(`Errores (${errorItems.length})`, errorItems),
    textSection(`Advertencias (${warningItems.length})`, warningItems),
    textSection("Contexto", contextItems),
    textSection("Detalle", detailItems)
  );
  if (logText) {
    const logLines = logText.split("\n").length;
    textParts.push(`Registro (últimas ${logLines} líneas)\n${logText}`);
  }
  const text = textParts.filter(Boolean).join("\n\n");

  const htmlParts = [`<p><strong>${escapeHtml(title)}</strong></p>`];
  if (summaryText) {
    htmlParts.push(
      `<h3 style="font-size:14px;margin:18px 0 6px">Resumen</h3>`,
      `<p style="margin:0">${escapeHtml(summaryText)}</p>`
    );
  }
  htmlParts.push(
    htmlSection(`Errores (${errorItems.length})`, errorItems),
    htmlSection(`Advertencias (${warningItems.length})`, warningItems),
    htmlSection("Contexto", contextItems),
    htmlSection("Detalle", detailItems)
  );
  if (logText) {
    htmlParts.push(
      `<h3 style="font-size:14px;margin:18px 0 6px">Registro</h3>`,
      `<pre style="font-size:12px;line-height:1.4;background:#f5f7fa;padding:8px;overflow-x:auto;white-space:pre-wrap">${escapeHtml(logText)}</pre>`
    );
  }

  const html = layout({
    appName,
    title: subject,
    bodyHtml: htmlParts.join(""),
  });
  return { subject, text, html };
}

/**
 * Aviso de estado o mantenimiento.
 *
 * @param {{ title: string, message: string, appName?: string }} data
 * @returns {{ subject: string, text: string, html: string }}
 */
export function statusTemplate({ title, message, appName = "WOLL Atacama" }) {
  const subject = `[${appName}] ${title}`;
  const text = `${title}\n\n${message}`;
  const html = layout({
    appName,
    title: subject,
    bodyHtml: [
      `<p><strong>${escapeHtml(title)}</strong></p>`,
      `<p>${escapeHtml(message)}</p>`,
    ].join(""),
  });
  return { subject, text, html };
}
