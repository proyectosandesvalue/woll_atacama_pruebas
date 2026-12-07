import test from "node:test";
import assert from "node:assert/strict";

import { createSession } from "../../admin/auth.js";
import { handleAdminAnalytics } from "../admin-analytics.js";

const ENV = { ADMIN_SESSION_SECRET: "s".repeat(48) };

function ctx(overrides = {}) {
  const session = createSession({ user: "admin", secret: ENV.ADMIN_SESSION_SECRET });
  return {
    env: ENV,
    query: { range: "7d" },
    req: {
      headers: {
        cookie: `woll_admin=${encodeURIComponent(session.token)}`,
      },
    },
    ...overrides,
  };
}

function fakeDb() {
  return {
    pool: { query: async () => [] },
    query: async (sql) => {
      if (sql.includes("COALESCE(MAX(c)")) return [{ peak: 3 }];
      if (sql.includes("AS bucket") && sql.includes("AS pageviews")) {
        return [
          { bucket: "2026-12-01", pageviews: 50, visitors: 20 },
          { bucket: "2026-12-02", pageviews: 50, visitors: 20 },
        ];
      }
      if (sql.includes("AS bucket") && sql.includes("AS chats")) {
        return [
          { bucket: "2026-12-01", chats: 10 },
          { bucket: "2026-12-02", chats: 10 },
        ];
      }
      if (sql.includes("COUNT(*)::int AS pageviews")) {
        return [{ pageviews: 100, visitors: 40, sessions: 50 }];
      }
      if (sql.includes("COUNT(*)::int AS chats") && sql.includes("chat_visitors")) {
        return [
          {
            chats: 20,
            chat_visitors: 15,
            abstained: 2,
            latency_p50: 1200,
            latency_p95: 3000,
          },
        ];
      }
      if (sql.includes("GROUP BY page")) return [{ page: "/visor", count: 60 }];
      if (sql.includes("country = 'CL'")) {
        return [
          { country: "CL", region: "Atacama", city: "Copiapó", count: 10 },
          { country: "CL", region: "Atacama", city: "Tierra Amarilla", count: 3 },
        ];
      }
      if (sql.includes("GROUP BY country")) return [{ country: "CL", count: 30 }];
      if (sql.includes("COALESCE(domain")) return [{ domain: "CLIMA", count: 8 }];
      if (sql.includes("COALESCE(intent")) return [{ intent: "consulta", count: 7 }];
      if (sql.includes("COALESCE(pipeline")) return [{ pipeline: "clima.pipeline", count: 6 }];
      if (sql.includes("unnest(tool_names)")) return [{ tool: "get_station_weather", count: 5 }];
      if (sql.includes("f.rating = 'down'")) return [{ reason: "incorrect", count: 2 }];
      if (sql.includes("LEFT JOIN chat.feedback")) {
        return [
          { rating: "up", count: 5 },
          { rating: "down", count: 2 },
        ];
      }
      return [];
    },
  };
}

test("devuelve agregados y suprime ciudades pequeñas", async () => {
  const result = await handleAdminAnalytics(ctx(), {
    getDB: async () => fakeDb(),
    now: new Date("2026-12-07T12:00:00Z"),
  });
  assert.equal(result.status, 200);
  assert.equal(result.body.totals.pageviews, 100);
  assert.equal(result.body.totals.visitors, 40);
  assert.equal(result.body.totals.chats, 20);
  assert.equal(result.body.totals.questionsPerMinutePeak, 3);
  assert.equal(result.body.totals.abstentionRate, 0.1);
  assert.equal(result.body.totals.feedbackUp, 5);
  assert.equal(result.body.totals.feedbackDown, 2);
  assert.equal(result.body.series.labels.length, 2);
  assert.equal(result.body.series.chats[0], 10);
  assert.equal(result.body.topCities.length, 2);
  assert.equal(result.body.topCities[1].city, "otros");
  assert.equal(result.body.topCities[1].count, 3);
  assert.equal(result.body.topDomains[0].domain, "CLIMA");
  assert.equal(result.body.topTools[0].tool, "get_station_weather");
});

test("rechaza rangos inválidos y sesión ausente", async () => {
  const invalid = await handleAdminAnalytics(ctx({ query: { range: "90d" } }), {
    getDB: async () => fakeDb(),
  });
  assert.equal(invalid.status, 400);

  const noSession = await handleAdminAnalytics(ctx({ req: { headers: {} } }), {
    getDB: async () => fakeDb(),
  });
  assert.equal(noSession.status, 401);
});
