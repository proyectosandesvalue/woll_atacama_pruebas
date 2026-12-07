/**
 * Caché en memoria para el valor numérico del píxel Copernicus.
 *
 * Evita repetir la llamada a Statistical API cuando el usuario hace clic dos
 * veces en el mismo lugar, con la misma capa, fecha y buffer. En Vercel el
 * estado es por instancia; en el VPS es un singleton de proceso. No guarda
 * datos personales: solo la clave geográfica y la respuesta del índice.
 */

const DEFAULT_TTL_MS = 5 * 60_000;
const DEFAULT_MAX_ENTRIES = 500;

/** @type {Map<string, {expiresAt:number, value:object}>} */
const entries = new Map();

function positiveInt(value, fallback) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : fallback;
}

function roundCoord(value) {
  return Number(value).toFixed(5);
}

/**
 * Construye la clave. Redondear a 5 decimales (~1,1 m) hace que dos clics
 * sobre el mismo píxel compartan entrada sin desplazar el AOI de forma
 * perceptible para un buffer de 10 m.
 *
 * @param {{
 *   layerId:string,
 *   lat:number,
 *   lon:number,
 *   date?:string|null,
 *   bufferM?:number
 * }} input
 */
export function pixelCacheKey({ layerId, lat, lon, date = null, bufferM = 10 }) {
  return [
    layerId,
    roundCoord(lat),
    roundCoord(lon),
    date || "latest",
    Number(bufferM) || 10,
  ].join("|");
}

/**
 * @param {string} key
 * @param {{now?:number, ttlMs?:number}} [opts]
 * @returns {object|null}
 */
export function getCachedPixel(key, opts = {}) {
  const now = opts.now ?? Date.now();
  const entry = entries.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= now) {
    entries.delete(key);
    return null;
  }
  // Renovar el orden de inserción para una evicción tipo LRU.
  entries.delete(key);
  entries.set(key, entry);
  return entry.value;
}

/**
 * @param {string} key
 * @param {object} value
 * @param {{now?:number, ttlMs?:number, maxEntries?:number}} [opts]
 */
export function setCachedPixel(key, value, opts = {}) {
  const now = opts.now ?? Date.now();
  const ttlMs = positiveInt(opts.ttlMs, DEFAULT_TTL_MS);
  const maxEntries = positiveInt(opts.maxEntries, DEFAULT_MAX_ENTRIES);

  entries.delete(key);
  entries.set(key, { expiresAt: now + ttlMs, value });

  while (entries.size > maxEntries) {
    const oldest = entries.keys().next().value;
    entries.delete(oldest);
  }
}

/** Solo para tests. */
export function _resetPixelCache() {
  entries.clear();
}

/** Solo para diagnóstico. */
export function getPixelCacheSize() {
  return entries.size;
}

export const PIXEL_CACHE_DEFAULTS = Object.freeze({
  ttlMs: DEFAULT_TTL_MS,
  maxEntries: DEFAULT_MAX_ENTRIES,
});
