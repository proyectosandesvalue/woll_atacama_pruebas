/**
 * POST /api/analytics/pageview — captura pública y first-party (Sprint 51).
 *
 * No usa cookies. No guarda IP ni user-agent: solo hashes diarios y agregados
 * geográficos. Si falta configuración o la DB falla, responde 204 sin afectar
 * la página.
 */
import { getDB as defaultGetDB } from "../db/pool.js";
import {
  analyticsEnabled,
  checkPageviewRateLimit,
  deviceFromUserAgent,
  isBotUserAgent,
  isDoNotTrack,
  normalizePage,
  referrerHost,
  sessionHash,
  visitorHash,
} from "../analytics/hash.js";
import { resolveGeo } from "../analytics/geo.js";

function noContent() {
  return { status: 204, headers: { "Cache-Control": "no-store" } };
}

function isPostgres(db) {
  return Boolean(db && db.pool && typeof db.query === "function");
}

export async function handlePageview(
  ctx,
  { getDB = defaultGetDB } = {}
) {
  const env = ctx.env || process.env;
  if (!analyticsEnabled(env) || !env.ANALYTICS_SALT) return noContent();
  if (isDoNotTrack(ctx.req?.headers?.dnt)) return noContent();

  const body = ctx.body && typeof ctx.body === "object" ? ctx.body : {};
  const page = normalizePage(body.page);
  if (!page) return noContent();

  const userAgent = String(ctx.req?.headers?.["user-agent"] || "");
  if (isBotUserAgent(userAgent)) return noContent();

  const ip = ctx.ip;
  if (!ip) return noContent();

  const visitor = visitorHash({
    ip,
    userAgent,
    salt: env.ANALYTICS_SALT,
  });
  if (!visitor) return noContent();
  if (!checkPageviewRateLimit(visitor)) return noContent();

  const session = String(body.session || "").slice(0, 80) || null;
  const sessionValue = sessionHash({ session, salt: env.ANALYTICS_SALT });
  const geo = resolveGeo(ip, { country: ctx.country });
  const device = deviceFromUserAgent(userAgent);
  const referrer = referrerHost(body.referrer);

  let db;
  try {
    db = await getDB();
  } catch {
    return noContent();
  }
  if (!isPostgres(db)) return noContent();

  try {
    await db.query(
      `INSERT INTO analytics.page_views
         (page, referrer_host, device, country, region, city,
          visitor_hash, session_hash, request_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        page,
        referrer,
        device,
        geo.country,
        geo.region,
        geo.city,
        visitor,
        sessionValue,
        ctx.requestId || null,
      ]
    );
  } catch (err) {
    console.warn("[analytics] no se pudo registrar el pageview:", err?.message || err);
  }

  return noContent();
}
