/**
 * Hashes, dispositivos y validación de páginas para analítica (Sprint 51).
 *
 * No se guarda IP, user-agent ni sesión en claro. El visitante usa una sal
 * diaria; la sesión se hashea con la misma sal. No hay cookies.
 */
import { createHmac } from "node:crypto";

export const ANALYTICS_PAGES = new Set([
  "/",
  "/geodatos.html",
  "/index.html",
  "/visor",
  "/chat",
  "/help.html",
  "/terminos.html",
  "/privacidad.html",
  "/fuentes.html",
]);

const BOT_RE =
  /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegram|curl|wget|python-requests|headless|monitoring|uptime/i;

export function analyticsEnabled(env = process.env) {
  const value = String(env.ANALYTICS_ENABLED || "").toLowerCase();
  return value === "1" || value === "true" || value === "yes";
}

export function isDoNotTrack(value) {
  return String(value || "").trim() === "1";
}

export function chileDay(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Santiago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function hmac(value, salt) {
  return createHmac("sha256", salt).update(String(value)).digest("hex");
}

/**
 * Visitante diario aproximado. No hay identificador persistente.
 * @param {{ ip?: string, userAgent?: string, now?: Date, salt?: string }} opts
 * @returns {string|null}
 */
export function visitorHash({
  ip,
  userAgent = "",
  now = new Date(),
  salt = process.env.ANALYTICS_SALT,
} = {}) {
  if (!ip || !salt) return null;
  return hmac(`${ip}\n${userAgent}`, `${salt}:${chileDay(now)}`).slice(0, 16);
}

/**
 * @param {{ session?: string|null, salt?: string }} opts
 * @returns {string|null}
 */
export function sessionHash({
  session,
  salt = process.env.ANALYTICS_SALT,
} = {}) {
  if (!session || !salt) return null;
  return hmac(session, salt).slice(0, 16);
}

export function isBotUserAgent(userAgent) {
  return BOT_RE.test(String(userAgent || ""));
}

export function deviceFromUserAgent(userAgent) {
  const value = String(userAgent || "");
  if (!value) return "unknown";
  if (isBotUserAgent(value)) return "bot";
  if (/ipad|tablet|kindle|silk|playbook/i.test(value)) return "tablet";
  if (/mobi|android|iphone|ipod|windows phone/i.test(value)) return "mobile";
  return "desktop";
}

/**
 * Devuelve solo el host del referrer, nunca la URL completa.
 * @param {string|undefined} referrer
 * @returns {string|null}
 */
export function referrerHost(referrer) {
  const value = String(referrer || "").trim();
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.hostname || null;
  } catch {
    return null;
  }
}

/**
 * Normaliza y valida una página pública. Sin query string.
 * @param {string|undefined} page
 * @returns {string|null}
 */
export function normalizePage(page) {
  let value = String(page || "").trim();
  if (!value || value.length > 200) return null;
  value = value.split("?")[0].split("#")[0];
  if (!value.startsWith("/")) value = `/${value}`;
  if (value.length > 1 && value.endsWith("/")) value = value.slice(0, -1);
  return ANALYTICS_PAGES.has(value) ? value : null;
}

// Rate limit simple para el endpoint público; por visitante hasheado.
const pageRequests = new Map();
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 120;

export function checkPageviewRateLimit(key, now = Date.now()) {
  if (!key) return true;
  const recent = (pageRequests.get(key) || []).filter(
    (at) => now - at < WINDOW_MS
  );
  if (recent.length >= MAX_REQUESTS) {
    pageRequests.set(key, recent);
    return false;
  }
  recent.push(now);
  pageRequests.set(key, recent);
  if (pageRequests.size > 5000) {
    for (const [k, stamps] of pageRequests) {
      if (!stamps.some((at) => now - at < WINDOW_MS)) pageRequests.delete(k);
    }
  }
  return true;
}

export function _resetPageviewRateLimitForTests() {
  pageRequests.clear();
}
