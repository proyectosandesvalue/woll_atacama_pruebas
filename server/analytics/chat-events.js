/**
 * Evento de analítica por consulta de chat (Sprint 51).
 *
 * Se ejecuta después de responder y nunca bloquea ni rompe el chat. No guarda
 * la pregunta: solo ruta, clasificación, tools, latencia, estado y geografía
 * agregada.
 */
import { getDB as defaultGetDB } from "../db/pool.js";
import {
  analyticsEnabled,
  sessionHash,
  visitorHash,
} from "./hash.js";
import { resolveGeo } from "./geo.js";

function isPostgres(db) {
  return Boolean(db && db.pool && typeof db.query === "function");
}

function toolList(values) {
  if (!Array.isArray(values)) return [];
  return [...new Set(values.filter((value) => typeof value === "string" && value))]
    .slice(0, 20);
}

/**
 * @param {{
 *   ctx?: object,
 *   responseId?: string|null,
 *   sessionId?: string|null,
 *   route?: string|null,
 *   tier?: number|null,
 *   classification?: {domain?:string, intent?:string, pipeline?:string}|null,
 *   pipeline?: string|null,
 *   toolsCount?: number|null,
 *   toolNames?: string[],
 *   latencyMs?: number|null,
 *   status?: number|null,
 *   abstained?: boolean,
 *   getDB?: Function
 * }} opts
 */
export async function recordChatEvent({
  ctx = {},
  responseId = null,
  sessionId = null,
  route = null,
  tier = null,
  classification = null,
  pipeline = null,
  toolsCount = null,
  toolNames = [],
  latencyMs = null,
  status = 200,
  abstained = false,
  getDB = defaultGetDB,
} = {}) {
  const env = ctx.env || process.env;
  if (!analyticsEnabled(env) || !env.ANALYTICS_SALT) return;

  const visitor = visitorHash({
    ip: ctx.ip,
    userAgent: ctx.userAgent || "",
    salt: env.ANALYTICS_SALT,
  });
  const session = sessionHash({
    session: sessionId,
    salt: env.ANALYTICS_SALT,
  });
  const geo = resolveGeo(ctx.ip, { country: ctx.country });

  let db;
  try {
    db = await getDB();
  } catch {
    return;
  }
  if (!isPostgres(db)) return;

  try {
    await db.query(
      `INSERT INTO analytics.chat_events
         (request_id, response_id, route, tier, domain, intent, pipeline,
          tools_count, tool_names, latency_ms, status, abstained,
          country, region, city, visitor_hash, session_hash)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
       ON CONFLICT (response_id) DO NOTHING`,
      [
        ctx.requestId || null,
        responseId,
        route,
        Number.isInteger(tier) ? tier : null,
        classification?.domain || null,
        classification?.intent || null,
        pipeline || classification?.pipeline || null,
        Number.isInteger(toolsCount) ? toolsCount : null,
        toolList(toolNames),
        Number.isFinite(Number(latencyMs)) ? Math.round(Number(latencyMs)) : null,
        Number.isInteger(status) ? status : null,
        Boolean(abstained),
        geo.country,
        geo.region,
        geo.city,
        visitor,
        session,
      ]
    );
  } catch (err) {
    console.warn(
      "[analytics] no se pudo registrar el evento de chat:",
      err?.message || err
    );
  }
}
