/**
 * GET /api/admin/analytics — agregados owner-only (Sprint 51).
 *
 * Devuelve solo agregados: visitantes, páginas, países/ciudades, consultas,
 * temas/tools, feedback y series. Nunca expone filas crudas ni IP.
 */
import { getDB as defaultGetDB } from "../db/pool.js";
import { json, requireSession } from "./admin.js";

const RANGES = { "24h": 24, "7d": 168, "30d": 720 };
const MAX_RANGE_MS = 90 * 24 * 60 * 60 * 1000;
const SMALL_CELL = 5;

function rowsOf(result) {
  return Array.isArray(result) ? result : result?.rows || [];
}

function number(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function parseDate(value, endOfDay = false) {
  if (!value) return null;
  const raw = String(value);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(raw)
    ? new Date(`${raw}T${endOfDay ? "23:59:59" : "00:00:00"}Z`)
    : new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date;
}

function parseRange(query = {}, now = new Date()) {
  const preset = String(query.range || "7d");
  let from;
  let to;
  if (preset === "custom") {
    from = parseDate(query.from);
    to = parseDate(query.to, true);
    if (!from || !to) return null;
  } else {
    const hours = RANGES[preset];
    if (!hours) return null;
    to = new Date(now);
    from = new Date(to.getTime() - hours * 3600_000);
  }
  if (to <= from) return null;
  if (to.getTime() - from.getTime() > MAX_RANGE_MS) return null;
  return { range: preset, from, to };
}

function bucketExpr(unit) {
  return unit === "hour"
    ? "to_char(date_trunc('hour', created_at AT TIME ZONE 'America/Santiago'), 'YYYY-MM-DD HH24:00')"
    : "to_char(date_trunc('day', created_at AT TIME ZONE 'America/Santiago'), 'YYYY-MM-DD')";
}

function suppressCities(rows) {
  const visible = [];
  let other = 0;
  for (const row of rows) {
    if (number(row.count) < SMALL_CELL) other += number(row.count);
    else visible.push(row);
  }
  if (other > 0) {
    visible.push({ country: "CL", region: null, city: "otros", count: other });
  }
  return visible;
}

function mergeSeries(pageRows, chatRows) {
  const map = new Map();
  for (const row of pageRows) {
    map.set(row.bucket, {
      bucket: row.bucket,
      pageviews: number(row.pageviews),
      visitors: number(row.visitors),
      chats: 0,
    });
  }
  for (const row of chatRows) {
    const current = map.get(row.bucket) || {
      bucket: row.bucket,
      pageviews: 0,
      visitors: 0,
      chats: 0,
    };
    current.chats = number(row.chats);
    map.set(row.bucket, current);
  }
  const series = [...map.values()].sort((a, b) => a.bucket.localeCompare(b.bucket));
  return {
    labels: series.map((row) => row.bucket),
    pageviews: series.map((row) => row.pageviews),
    visitors: series.map((row) => row.visitors),
    chats: series.map((row) => row.chats),
  };
}

export async function handleAdminAnalytics(
  ctx,
  { getDB = defaultGetDB, now = new Date() } = {}
) {
  const auth = requireSession(ctx);
  if (auth.error) return auth.error;

  const range = parseRange(ctx.query || {}, now);
  if (!range) {
    return json(400, { error: "Rango inválido. Usa 24h, 7d, 30d o un custom de hasta 90 días." });
  }

  let db;
  try {
    db = await getDB();
  } catch {
    return json(503, { error: "PostgreSQL no disponible." });
  }
  if (!db?.pool || typeof db.query !== "function") {
    return json(503, { error: "La analítica requiere PostgreSQL." });
  }

  const from = range.from.toISOString();
  const to = range.to.toISOString();
  const unit = range.range === "24h" ? "hour" : "day";
  const bucket = bucketExpr(unit);
  const window = "created_at >= $1 AND created_at < $2";
  const params = [from, to];

  try {
    const [
      pageTotals,
      chatTotals,
      peakRows,
      pageSeries,
      chatSeries,
      topPages,
      topCountries,
      topCities,
      topDomains,
      topIntents,
      topPipelines,
      topTools,
      feedbackRows,
      feedbackReasons,
    ] = await Promise.all([
      db.query(
        `SELECT COUNT(*)::int AS pageviews,
                COUNT(DISTINCT visitor_hash)::int AS visitors,
                COUNT(DISTINCT session_hash)::int AS sessions
           FROM analytics.page_views WHERE ${window}`,
        params
      ),
      db.query(
        `SELECT COUNT(*)::int AS chats,
                COUNT(DISTINCT visitor_hash)::int AS chat_visitors,
                COUNT(*) FILTER (WHERE abstained)::int AS abstained,
                COALESCE(percentile_cont(0.5) WITHIN GROUP (ORDER BY latency_ms), 0)::int AS latency_p50,
                COALESCE(percentile_cont(0.95) WITHIN GROUP (ORDER BY latency_ms), 0)::int AS latency_p95
           FROM analytics.chat_events WHERE ${window}`,
        params
      ),
      db.query(
        `SELECT COALESCE(MAX(c), 0)::int AS peak
           FROM (
             SELECT date_trunc('minute', created_at) AS bucket, COUNT(*)::int AS c
               FROM analytics.chat_events WHERE ${window}
              GROUP BY 1
           ) s`,
        params
      ),
      db.query(
        `SELECT ${bucket} AS bucket,
                COUNT(*)::int AS pageviews,
                COUNT(DISTINCT visitor_hash)::int AS visitors
           FROM analytics.page_views WHERE ${window}
          GROUP BY 1 ORDER BY 1`,
        params
      ),
      db.query(
        `SELECT ${bucket} AS bucket, COUNT(*)::int AS chats
           FROM analytics.chat_events WHERE ${window}
          GROUP BY 1 ORDER BY 1`,
        params
      ),
      db.query(
        `SELECT page, COUNT(*)::int AS count
           FROM analytics.page_views WHERE ${window}
          GROUP BY page ORDER BY count DESC, page LIMIT 10`,
        params
      ),
      db.query(
        `SELECT country, COUNT(*)::int AS count
           FROM analytics.page_views WHERE ${window} AND country IS NOT NULL
          GROUP BY country ORDER BY count DESC LIMIT 10`,
        params
      ),
      db.query(
        `SELECT country, region, city, COUNT(*)::int AS count
           FROM analytics.page_views
          WHERE ${window} AND country = 'CL' AND city IS NOT NULL
          GROUP BY country, region, city ORDER BY count DESC LIMIT 20`,
        params
      ),
      db.query(
        `SELECT COALESCE(domain, 'sin_clasificar') AS domain, COUNT(*)::int AS count
           FROM analytics.chat_events WHERE ${window}
          GROUP BY 1 ORDER BY count DESC LIMIT 10`,
        params
      ),
      db.query(
        `SELECT COALESCE(intent, 'sin_intent') AS intent, COUNT(*)::int AS count
           FROM analytics.chat_events WHERE ${window}
          GROUP BY 1 ORDER BY count DESC LIMIT 10`,
        params
      ),
      db.query(
        `SELECT COALESCE(pipeline, 'sin_pipeline') AS pipeline, COUNT(*)::int AS count
           FROM analytics.chat_events WHERE ${window}
          GROUP BY 1 ORDER BY count DESC LIMIT 10`,
        params
      ),
      db.query(
        `SELECT tool, COUNT(*)::int AS count
           FROM analytics.chat_events, unnest(tool_names) AS tool
          WHERE ${window}
          GROUP BY tool ORDER BY count DESC LIMIT 10`,
        params
      ),
      db.query(
        `SELECT COALESCE(f.rating, 'sin') AS rating, COUNT(*)::int AS count
           FROM analytics.chat_events c
           LEFT JOIN chat.feedback f ON f.response_id = c.response_id
          WHERE c.created_at >= $1 AND c.created_at < $2
          GROUP BY 1`,
        params
      ),
      db.query(
        `SELECT COALESCE(f.reason, 'otro') AS reason, COUNT(*)::int AS count
           FROM analytics.chat_events c
           JOIN chat.feedback f ON f.response_id = c.response_id
          WHERE c.created_at >= $1 AND c.created_at < $2 AND f.rating = 'down'
          GROUP BY 1 ORDER BY count DESC LIMIT 10`,
        params
      ),
    ]);

    const page = rowsOf(pageTotals)[0] || {};
    const chat = rowsOf(chatTotals)[0] || {};
    const pages = number(page.pageviews);
    const visitors = number(page.visitors);
    const chats = number(chat.chats);
    const durationMinutes = Math.max(
      1,
      (range.to.getTime() - range.from.getTime()) / 60_000
    );
    const feedback = rowsOf(feedbackRows);
    const up = number(feedback.find((row) => row.rating === "up")?.count);
    const down = number(feedback.find((row) => row.rating === "down")?.count);

    return json(200, {
      range: {
        ...range,
        from: from,
        to: to,
        unit,
      },
      totals: {
        pageviews: pages,
        visitors,
        sessions: number(page.sessions),
        chats,
        chatVisitors: number(chat.chat_visitors),
        chatsPerVisitor: visitors > 0 ? chats / visitors : 0,
        questionsPerMinuteAvg: chats / durationMinutes,
        questionsPerMinutePeak: number(rowsOf(peakRows)[0]?.peak),
        abstentionRate: chats > 0 ? number(chat.abstained) / chats : 0,
        latencyP50: number(chat.latency_p50),
        latencyP95: number(chat.latency_p95),
        feedbackUp: up,
        feedbackDown: down,
      },
      series: mergeSeries(rowsOf(pageSeries), rowsOf(chatSeries)),
      topPages: rowsOf(topPages),
      topCountries: rowsOf(topCountries),
      topCities: suppressCities(rowsOf(topCities)),
      topDomains: rowsOf(topDomains),
      topIntents: rowsOf(topIntents),
      topPipelines: rowsOf(topPipelines),
      topTools: rowsOf(topTools),
      feedbackReasons: rowsOf(feedbackReasons),
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[admin:analytics] error:", err?.message || err);
    return json(503, { error: "No se pudieron calcular las métricas." });
  }
}
