import test from "node:test";
import assert from "node:assert/strict";

import { recordChatEvent } from "../chat-events.js";
import { _resetGeoReaderForTests } from "../geo.js";

const ENV = {
  ANALYTICS_ENABLED: "1",
  ANALYTICS_SALT: "s".repeat(48),
  GEOIP_CITY_DB: "/tmp/geodb-inexistente-chat.mmdb",
};

function fakeDb() {
  const calls = [];
  return {
    calls,
    pool: { query: async () => [] },
    query: async (sql, params) => {
      calls.push({ sql, params });
      return [];
    },
  };
}

test("el evento de chat guarda temas/tools/latencia y no la pregunta", async () => {
  _resetGeoReaderForTests();
  const db = fakeDb();
  await recordChatEvent({
    ctx: {
      env: ENV,
      ip: "1.2.3.4",
      country: "CL",
      userAgent: "Mozilla/5.0",
      requestId: "req-9",
    },
    responseId: "11111111-1111-1111-1111-111111111111",
    sessionId: "session-9",
    route: "router",
    tier: 1,
    classification: { domain: "CLIMA", intent: "consulta", pipeline: "clima.pipeline" },
    pipeline: "clima.pipeline",
    toolsCount: 2,
    toolNames: ["get_station_weather", "get_station_weather", "list_climate_stations"],
    latencyMs: 1234,
    status: 200,
    abstained: false,
    getDB: async () => db,
  });

  assert.equal(db.calls.length, 1);
  assert.match(db.calls[0].sql, /INSERT INTO analytics\.chat_events/);
  assert.match(db.calls[0].sql, /ON CONFLICT DO NOTHING/);
  const params = db.calls[0].params;
  assert.equal(params[0], "req-9");
  assert.equal(params[2], "router");
  assert.equal(params[4], "CLIMA");
  assert.equal(params[5], "consulta");
  assert.deepEqual(params[8], ["get_station_weather", "list_climate_stations"]);
  assert.equal(params[9], 1234);
  assert.equal(params[10], 200);
  assert.equal(params[11], false);
  assert.ok(params.every((value) => !String(value).includes("¿")));
});

test("sin flag o sin base no registra", async () => {
  const db = fakeDb();
  await recordChatEvent({
    ctx: { env: { ...ENV, ANALYTICS_ENABLED: "0" }, ip: "1.2.3.4" },
    responseId: "22222222-2222-2222-2222-222222222222",
    getDB: async () => db,
  });
  assert.equal(db.calls.length, 0);
});

test("un fallo de base no rompe el chat", async () => {
  await recordChatEvent({
    ctx: { env: ENV, ip: "1.2.3.4" },
    responseId: "33333333-3333-3333-3333-333333333333",
    getDB: async () => {
      throw new Error("db down");
    },
  });
});
