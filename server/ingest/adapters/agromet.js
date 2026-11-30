// server/ingest/adapters/agromet.js
//
// Scraping de la última lectura de Agromet (INIA).
//
// El HTML de Agromet cambió: la fecha viene dentro del span precedida por un
// icono (<img>), por lo que un regex `>([^<]+)<` no la encuentra. Aquí se
// extrae el contenido completo del span, se quitan las etiquetas y se parsean
// varios formatos de fecha. Una lectura antigua no es un error del scraper:
// se informa como advertencia para que la corrida quede `partial`.

import https from "https";

const AGROMET_BASE = "https://www.agromet.cl/ext/aux/getUltLectEma.php";
const DEFAULT_TIMEOUT_MS = 20_000;
const DEFAULT_RETRIES = 2;
const DEFAULT_RETRY_DELAY_MS = 1_000;
const DEFAULT_STALE_HOURS = 24;

const BROWSER_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  Accept:
    "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
  "Accept-Language": "es-CL,es;q=0.9,en;q=0.8",
  Connection: "keep-alive",
  "Upgrade-Insecure-Requests": "1",
  "Sec-Fetch-Dest": "document",
  "Sec-Fetch-Mode": "navigate",
  "Sec-Fetch-Site": "none",
  "Sec-Fetch-User": "?1",
};

const MONTHS = {
  enero: 1,
  febrero: 2,
  marzo: 3,
  abril: 4,
  mayo: 5,
  junio: 6,
  julio: 7,
  agosto: 8,
  septiembre: 9,
  setiembre: 9,
  octubre: 10,
  noviembre: 11,
  diciembre: 12,
};

function envInt(name, fallback) {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

function defaultSleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Offset de Chile continental (America/Santiago) para un instante dado.
 * Evita hardcodear -03:00: en invierno es -04:00.
 *
 * @param {number} timestamp
 * @returns {number} offset en milisegundos
 */
function santiagoOffsetMs(timestamp) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Santiago",
    timeZoneName: "longOffset",
  }).formatToParts(new Date(timestamp));
  const name = parts.find((part) => part.type === "timeZoneName")?.value || "";
  const match = name.match(/GMT([+-])(\d{2}):(\d{2})/);
  if (!match) return -4 * 3_600_000;
  const sign = match[1] === "-" ? -1 : 1;
  return sign * (Number(match[2]) * 3_600_000 + Number(match[3]) * 60_000);
}

/**
 * Convierte una fecha/hora local de Chile a ISO UTC.
 *
 * @param {number} year
 * @param {number} month 1-12
 * @param {number} day
 * @param {number} hour
 * @param {number} minute
 * @param {number} second
 * @returns {string|null}
 */
function chileLocalToIso(year, month, day, hour, minute, second) {
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31 ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59 ||
    second < 0 ||
    second > 59
  ) {
    return null;
  }
  const naive = Date.UTC(year, month - 1, day, hour, minute, second);
  // Dos iteraciones: la primera estima el instante, la segunda corrige si el
  // offset cambió por el horario de verano.
  let timestamp = naive - santiagoOffsetMs(naive);
  timestamp = naive - santiagoOffsetMs(timestamp);
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

/**
 * Parsea la fecha de última lectura de Agromet en distintos formatos.
 *
 * Acepta, entre otros:
 *   - 25/11/2026 03:00
 *   - 25-11-2026 03:00:00
 *   - 2026-11-25 03:00
 *   - 25 de noviembre de 2026, 03:00
 *
 * @param {string|null|undefined} raw
 * @returns {string|null} ISO UTC o null si no se reconoce
 */
export function parseAgrometFecha(raw) {
  if (!raw) return null;
  const text = String(raw).replace(/\s+/g, " ").trim();

  // ISO / año primero: 2026-11-25 03:00[:00]
  let match = text.match(
    /(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/
  );
  if (match) {
    return chileLocalToIso(
      Number(match[1]),
      Number(match[2]),
      Number(match[3]),
      Number(match[4] || 0),
      Number(match[5] || 0),
      Number(match[6] || 0)
    );
  }

  // Formato chileno: dd/mm/yyyy o dd-mm-yyyy, con hora opcional.
  match = text.match(
    /(\d{1,2})[/-](\d{1,2})[/-](\d{4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/
  );
  if (match) {
    return chileLocalToIso(
      Number(match[3]),
      Number(match[2]),
      Number(match[1]),
      Number(match[4] || 0),
      Number(match[5] || 0),
      Number(match[6] || 0)
    );
  }

  // Formato largo en español: 25 de noviembre de 2026, 03:00
  match = text.match(
    /(\d{1,2})\s+de\s+([a-záéíóúñ]+)\s+de\s+(\d{4})(?:[,\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/i
  );
  if (match) {
    const month = MONTHS[match[2].toLowerCase()];
    if (!month) return null;
    return chileLocalToIso(
      Number(match[3]),
      month,
      Number(match[1]),
      Number(match[4] || 0),
      Number(match[5] || 0),
      Number(match[6] || 0)
    );
  }

  return null;
}

/**
 * Extrae el contenido del span de última lectura y detecta el aviso de
 * "demasiado antigua" que Agromet escribe en el atributo title.
 *
 * @param {string} html
 * @returns {{text: string|null, staleHint: boolean}}
 */
export function extractAgrometFecha(html) {
  if (!html) return { text: null, staleHint: false };
  const marker = /id=['"]span_fecha_ultima_lectura['"]/i.exec(html);
  if (!marker) return { text: null, staleHint: false };

  const start = marker.index;
  const openEnd = html.indexOf(">", start);
  if (openEnd < 0) return { text: null, staleHint: false };
  const close = html.indexOf("</span>", openEnd + 1);
  const innerEnd = close >= 0 ? close : Math.min(html.length, openEnd + 500);
  const inner = html.slice(openEnd + 1, innerEnd);
  const block = html.slice(start, close >= 0 ? close + 7 : innerEnd);
  const text = inner.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

  return {
    text: text || null,
    staleHint: /demasiado antigua/i.test(block),
  };
}

/**
 * Extrae el nombre de la estación publicado en el HTML (fallback cuando la
 * configuración no lo trae).
 *
 * @param {string} html
 * @returns {string|null}
 */
function extractStationName(html) {
  const match = html.match(
    /class=['"]ul_texto ul_estacion['"][^>]*>([^<]+)</i
  );
  return match ? match[1].trim() : null;
}

/**
 * Una petición HTTP a Agromet, con timeout y sin validar el certificado
 * (el sitio tiene la cadena SSL rota desde hace años).
 *
 * @param {string} url
 * @param {{emaId: string|number, timeoutMs: number}} opts
 * @returns {Promise<string>}
 */
export function fetchAgrometOnce(url, { emaId, timeoutMs }) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (fn, value) => {
      if (settled) return;
      settled = true;
      fn(value);
    };

    const req = https.get(
      url,
      {
        rejectUnauthorized: false,
        timeout: timeoutMs,
        headers: BROWSER_HEADERS,
      },
      (res) => {
        let data = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => {
          data += chunk;
        });
        res.on("end", () => {
          if (res.statusCode !== 200) {
            const error = new Error(
              `HTTP ${res.statusCode} al consultar Agromet (EMA ${emaId})`
            );
            error.agrometCode = "http";
            finish(reject, error);
          } else {
            finish(resolve, data);
          }
        });
        res.on("error", (error) => finish(reject, error));
      }
    );

    req.on("timeout", () => {
      const error = new Error(
        `Timeout de ${Math.round(timeoutMs / 1000)} s al conectar con Agromet (EMA ${emaId})`
      );
      error.agrometCode = "timeout";
      finish(reject, error);
      req.destroy();
    });

    req.on("error", (error) => finish(reject, error));
  });
}

/**
 * Consulta Agromet con reintentos y backoff exponencial.
 *
 * @param {string|number} emaId
 * @param {{
 *   timeoutMs?: number,
 *   retries?: number,
 *   retryDelayMs?: number,
 *   request?: Function,
 *   sleep?: Function,
 *   logger?: {warn?: Function}
 * }} [opts]
 * @returns {Promise<string>}
 */
export async function fetchAgrometHtml(emaId, opts = {}) {
  const timeoutMs = opts.timeoutMs ?? envInt("AGROMET_TIMEOUT_MS", DEFAULT_TIMEOUT_MS);
  const retries = opts.retries ?? envInt("AGROMET_RETRIES", DEFAULT_RETRIES);
  const retryDelayMs =
    opts.retryDelayMs ?? envInt("AGROMET_RETRY_DELAY_MS", DEFAULT_RETRY_DELAY_MS);
  const request = opts.request || fetchAgrometOnce;
  const sleep = opts.sleep || defaultSleep;
  const logger = opts.logger || console;
  const url = `${AGROMET_BASE}?ema_ia_id=${encodeURIComponent(emaId)}`;

  let lastError = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await request(url, { emaId, timeoutMs });
    } catch (error) {
      lastError = error;
      if (attempt >= retries) break;
      const delay = retryDelayMs * 2 ** attempt;
      logger.warn?.(
        `[agromet] reintento ${attempt + 1}/${retries} para EMA ${emaId} en ${delay} ms: ${error?.message || error}`
      );
      await sleep(delay);
    }
  }

  const attempts = retries + 1;
  const error = new Error(
    `${lastError?.message || "Error desconocido"} (EMA ${emaId}, ${attempts} intentos)`
  );
  error.agrometCode = lastError?.agrometCode || "fetch";
  error.cause = lastError;
  throw error;
}

function parseNum(value) {
  if (!value) return null;
  const num = String(value).replace(/[^\d,.-]/g, "").replace(",", ".");
  return Number.isNaN(Number(num)) ? null : Number(num);
}

function normalizeIndicatorValue(indicatorId, value) {
  if (indicatorId === "viento_vel") {
    return { value: value * 1.94384, unit: "kt" };
  }
  if (indicatorId === "viento_dir") return { value, unit: "°" };
  if (indicatorId === "precip") return { value, unit: "mm" };
  if (indicatorId === "radiacion") return { value, unit: "W/m2" };
  if (indicatorId === "humedad") return { value, unit: "%" };
  if (indicatorId === "presion") return { value, unit: "hPa" };
  return { value, unit: "°C" };
}

function formatChileDate(iso) {
  try {
    return new Intl.DateTimeFormat("es-CL", {
      timeZone: "America/Santiago",
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function formatChileLocalIso(iso) {
  try {
    const date = new Date(iso);
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Santiago",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }).formatToParts(date);
    const value = (type) =>
      parts.find((part) => part.type === type)?.value || "";
    const offsetMs = santiagoOffsetMs(date.getTime());
    const sign = offsetMs < 0 ? "-" : "+";
    const absolute = Math.abs(offsetMs);
    const offset = `${sign}${String(Math.floor(absolute / 3_600_000)).padStart(2, "0")}:${String(Math.floor((absolute % 3_600_000) / 60_000)).padStart(2, "0")}`;
    return `${value("year")}-${value("month")}-${value("day")}T${value("hour")}:${value("minute")}:${value("second")}${offset}`;
  } catch {
    return iso;
  }
}

/**
 * Ejecuta el scraping de una estación y hace UPSERT de sus valores.
 *
 * @param {object} db
 * @param {{id: string, nombre?: string}} source
 * @param {{params: {ema_id: string|number, codigo_entidad?: string, nombre?: string}}} endpoint
 * @param {{
 *   fetchHtml?: Function,
 *   now?: number,
 *   staleHours?: number,
 *   logger?: {warn?: Function}
 * }} [deps]
 * @returns {Promise<{
 *   loaded: number, skipped: number, errors: string[],
 *   warnings: string[], stationName: string|null, emaId: string|number,
 *   lastReadingAt: string, stale: boolean, ageHours: number,
 *   hourlyLoaded: number
 * }>}
 */
export async function runAgrometEndpoint(db, source, endpoint, deps = {}) {
  const emaId = endpoint.params.ema_id;
  const codigoEntidad = endpoint.params.codigo_entidad || `AGROMET_${emaId}`;
  const now = deps.now ?? Date.now();
  const staleHours =
    deps.staleHours ?? envInt("AGROMET_STALE_HOURS", DEFAULT_STALE_HOURS);
  const logger = deps.logger || console;

  const fetchHtml =
    deps.fetchHtml ||
    ((id) =>
      fetchAgrometHtml(id, {
        ...deps,
        logger,
      }));

  let html;
  try {
    html = await fetchHtml(emaId);
  } catch (error) {
    if (!error.agrometCode) {
      error.agrometCode = /timeout/i.test(error?.message || "")
        ? "timeout"
        : "fetch";
    }
    throw error;
  }

  if (!html.includes("span_fecha_ultima_lectura")) {
    const error = new Error(
      `Agromet bloqueó la petición o cambió el formato (EMA ${emaId})`
    );
    error.agrometCode = "parse";
    throw error;
  }

  const fecha = extractAgrometFecha(html);
  const lastReadingAt = parseAgrometFecha(fecha.text);
  if (!lastReadingAt) {
    const error = new Error(
      `No se pudo interpretar la fecha de Agromet (EMA ${emaId}: ${fecha.text || "sin texto"})`
    );
    error.agrometCode = "parse_date";
    throw error;
  }

  const ageHours = (now - new Date(lastReadingAt).getTime()) / 3_600_000;
  const stale = ageHours > staleHours;
  const periodLocal = formatChileLocalIso(lastReadingAt);

  const tempActualMatch = html.match(
    /class=['"]ul_texto ul_temp_actual['"][^>]*>([^<]+)</
  );

  const getDato = (title) => {
    const regex = new RegExp(`title=['"]${title}['"][^>]*>(.*?)</td>`, "i");
    const match = html.match(regex);
    if (!match) return null;
    return match[1].replace(/<[^>]*>/g, "").trim();
  };

  const stationName =
    endpoint.params.nombre ||
    endpoint.params.station_name ||
    extractStationName(html) ||
    null;

  const valores = {
    temp_avg: parseNum(tempActualMatch?.[1]),
    temp_max: parseNum(getDato("Temp. Máxima")),
    temp_min: parseNum(getDato("Temp. Mínima")),
    precip: parseNum(getDato("Precipitación horaria")),
    viento_vel: parseNum(getDato("Veloc. máx. viento")),
    viento_dir: parseNum(getDato("Dirección del viento")),
    radiacion: parseNum(getDato("Radiación solar máx.")),
    humedad: parseNum(getDato("Humed. rel. promedio")),
    presion: parseNum(getDato("Presión atmosférica")),
  };

  const entityId = `estacion:${codigoEntidad}`;
  const normalized = {};
  for (const [indicatorId, value] of Object.entries(valores)) {
    if (value === null) continue;
    normalized[indicatorId] = normalizeIndicatorValue(indicatorId, value);
  }

  let loaded = 0;
  for (const [indicatorId, item] of Object.entries(normalized)) {
    await db.rpc("ingest_upsert_value", {
      p_indicator_id: indicatorId,
      p_source_id: source.id,
      p_entity_id: entityId,
      p_entity_type: "estacion",
      p_entity_name: stationName,
      p_period_start: periodLocal,
      p_period_end: periodLocal,
      p_value: item.value,
      p_unit: item.unit,
      p_scenario: null,
      p_metadata: {
        agromet_ema: String(emaId),
        last_reading_at: lastReadingAt,
        stale,
        age_hours: Number(ageHours.toFixed(1)),
      },
    });
    loaded++;
  }

  let hourlyLoaded = 0;
  if (Object.keys(normalized).length > 0) {
    const payload = Object.fromEntries(
      Object.entries(normalized).map(([indicatorId, item]) => [
        indicatorId,
        item.value,
      ])
    );
    await db.rpc("ingest_upsert_station_hourly", {
      p_source_id: source.id,
      p_entity_id: entityId,
      p_entity_type: "estacion",
      p_entity_name: stationName,
      p_observed_at: lastReadingAt,
      p_payload: payload,
      p_metadata: {
        last_reading_at: lastReadingAt,
        stale,
        age_hours: Number(ageHours.toFixed(1)),
        station_name: stationName,
        endpoint: "agromet:scrape",
      },
    });
    hourlyLoaded = 1;
  }

  const warnings = [];
  if (stale) {
    warnings.push(
      `Dato desactualizado: última lectura ${formatChileDate(lastReadingAt)} (hace ${Math.round(ageHours)} h, umbral ${staleHours} h)`
    );
  }

  return {
    loaded,
    skipped: 0,
    errors: [],
    warnings,
    stationName,
    emaId,
    lastReadingAt,
    stale,
    ageHours,
    staleHint: fecha.staleHint,
    hourlyLoaded,
  };
}

/**
 * Resume el resultado por estación de una corrida Agromet.
 *
 * - success: todas las estaciones con datos vigentes.
 * - partial: al menos una estación desactualizada o con error, pero otras
 *   cargaron datos.
 * - failed: ninguna estación pudo cargar datos.
 *
 * @param {Array<{status: "ok"|"stale"|"failed", loaded?: number}>} results
 * @returns {{total: number, ok: number, stale: number, failed: number,
 *   loaded: number, status: "success"|"partial"|"failed", exitCode: 0|1|2}}
 */
export function summarizeAgrometResults(results = []) {
  const total = results.length;
  const ok = results.filter((item) => item.status === "ok").length;
  const stale = results.filter((item) => item.status === "stale").length;
  const failed = results.filter((item) => item.status === "failed").length;
  const loaded = results.reduce(
    (sum, item) => sum + (Number(item.loaded) || 0),
    0
  );

  let status = "success";
  if (total === 0 || failed === total) status = "failed";
  else if (failed > 0 || stale > 0) status = "partial";

  return {
    total,
    ok,
    stale,
    failed,
    loaded,
    status,
    exitCode: status === "success" ? 0 : status === "partial" ? 2 : 1,
  };
}
