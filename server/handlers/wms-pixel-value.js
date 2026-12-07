/**
 * Handler GET /api/wms-pixel-value
 *
 * Devuelve el valor numérico de un indicador Copernicus en un punto,
 * calculado por Statistical API sobre un pequeño buffer (por defecto 10 m).
 *
 * No usa el WMS visual: el WMS devuelve RGB. Este endpoint usa el evalscript
 * numérico y devuelve media, mín, máx, desviación y cantidad de píxeles.
 */

import { getWmsLayer } from "../chat/wms-catalog.js";
import {
  getStatistics,
  getIndexSpec,
  supportsStatistics,
} from "../copernicus/statistics.js";
import { pointBufferPolygon } from "../copernicus/aoi.js";
import {
  getCachedPixel,
  pixelCacheKey,
  setCachedPixel,
} from "../copernicus/pixel-cache.js";
import { checkProxyRateLimit } from "../proxy/rate-limiter.js";

function pad(value) {
  return String(value).padStart(2, "0");
}

function dateStr(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function isValidDate(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function defaultDateRange(now = new Date()) {
  const to = new Date(now);
  const from = new Date(now);
  from.setDate(from.getDate() - 10);
  return { from: dateStr(from), to: dateStr(to) };
}

/**
 * @param {Record<string, unknown>} query
 * @param {{
 *   fetchImpl?: typeof fetch,
 *   env?: NodeJS.ProcessEnv,
 *   now?: Date,
 *   ip?: string,
 * }} [opts]
 */
export async function handleWmsPixelValue(query = {}, opts = {}) {
  const {
    fetchImpl = fetch,
    env = process.env,
    now = new Date(),
    ip,
  } = opts;

  const rate = checkProxyRateLimit(ip ? `wms-pixel:${ip}` : ip, {
    env,
    maxPerMinute: Number(env.WMS_PIXEL_RATE_LIMIT_PER_MIN) || 60,
    maxBurst: Number(env.WMS_PIXEL_RATE_LIMIT_BURST) || 20,
  });
  if (!rate.ok) {
    return {
      status: 429,
      body: { error: "Demasiadas consultas de píxel. Espera unos segundos." },
      headers: { "Retry-After": String(rate.retryAfterSeconds) },
    };
  }

  const layerId = query.layer_id ? String(query.layer_id) : "";
  const lat = Number(query.lat);
  const lon = Number(query.lon);
  const bufferM = Math.min(
    Math.max(Number(query.buffer_m) || 10, 5),
    100
  );
  const date = query.date ? String(query.date) : null;

  if (!layerId) {
    return { status: 400, body: { error: "Falta layer_id" } };
  }
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return { status: 400, body: { error: "Faltan lat/lon válidos" } };
  }
  if (date && !isValidDate(date)) {
    return { status: 400, body: { error: "date debe ser YYYY-MM-DD" } };
  }

  const layer = getWmsLayer(layerId);
  if (!layer) {
    return { status: 404, body: { error: `Capa no encontrada: ${layerId}` } };
  }
  if (!layer.pixel_query || !supportsStatistics(layerId)) {
    return {
      status: 400,
      body: {
        error:
          `La capa ${layerId} no tiene valor numérico implementado. ` +
          "Usa la imagen o consulta otra capa.",
      },
    };
  }

  const spec = getIndexSpec(layerId);
  const { geometry } = pointBufferPolygon(lat, lon, bufferM);
  const range = date
    ? { from: date, to: date }
    : defaultDateRange(now);
  const interval = "P1D";
  const nowMs = now instanceof Date ? now.getTime() : Number(now) || Date.now();

  const cacheKey = pixelCacheKey({
    layerId,
    lat,
    lon,
    date,
    bufferM,
  });
  const cached = getCachedPixel(cacheKey, { now: nowMs });
  if (cached) {
    return {
      status: 200,
      body: cached,
      headers: {
        "Cache-Control": "public, max-age=60",
        "X-Pixel-Cache": "HIT",
      },
    };
  }

  const cacheHeaders = { "X-Pixel-Cache": "MISS" };
  const cacheOpts = {
    now: nowMs,
    ttlMs: Number(env.WMS_PIXEL_CACHE_TTL_MS) || undefined,
    maxEntries: Number(env.WMS_PIXEL_CACHE_MAX) || undefined,
  };

  try {
    const stats = await getStatistics({
      layerId,
      geometry,
      from: range.from,
      to: range.to,
      maxcc: layer.wmsMaxcc ?? 30,
      interval,
      resolutionM: 10,
      env,
      fetchImpl,
    });

    const candidates = (stats.series || []).filter((row) =>
      Number.isFinite(row.mean)
    );
    const chosen = date ? candidates[0] : candidates.at(-1);

    if (!chosen) {
      const body = {
        ok: true,
        layer_id: layerId,
        display_name: layer.display_name,
        indicator: spec?.label || layerId,
        value: null,
        date: date || null,
        from: range.from,
        to: range.to,
        buffer_m: bufferM,
        message:
          "Sin dato numérico para el punto, la fecha y la nubosidad solicitadas.",
      };
      setCachedPixel(cacheKey, body, cacheOpts);
      return {
        status: 200,
        body,
        headers: {
          "Cache-Control": "public, max-age=60",
          ...cacheHeaders,
        },
      };
    }

    const body = {
      ok: true,
      layer_id: layerId,
      display_name: layer.display_name,
      indicator: spec?.label || layerId,
      value: chosen.mean,
      unit: "índice",
      date: chosen.from ? chosen.from.slice(0, 10) : date || null,
      from: chosen.from,
      to: chosen.to,
      buffer_m: bufferM,
      min: chosen.min,
      max: chosen.max,
      stDev: chosen.stDev,
      sampleCount: chosen.sampleCount,
      noDataCount: chosen.noDataCount,
      percentiles: chosen.percentiles || null,
      range: layer.wmsFeatureInfo?.range || null,
      description: layer.description || null,
      note: `Media del indicador en un área de ${bufferM * 2} × ${bufferM * 2} m; fuente Sentinel-2 L2A (Copernicus Statistical API); no es el color de la imagen.`,
    };
    setCachedPixel(cacheKey, body, cacheOpts);
    return {
      status: 200,
      body,
      headers: {
        "Cache-Control": "public, max-age=60",
        ...cacheHeaders,
      },
    };
  } catch (err) {
    const message = String(err?.message || err);
    console.error(`[/api/wms-pixel-value] ${layerId}:`, message);
    const missingCredentials = message.includes("COPERNICUS_CLIENT_ID");
    return {
      status: missingCredentials ? 503 : 502,
      body: {
        error: missingCredentials
          ? "El valor numérico Copernicus no está configurado en el servidor."
          : "No se pudo calcular el valor numérico del píxel.",
      },
    };
  }
}
