import test from "node:test";
import assert from "node:assert/strict";

import { handlePageview } from "../analytics-pageview.js";
import { _resetPageviewRateLimitForTests } from "../../analytics/hash.js";
import { _resetGeoReaderForTests } from "../../analytics/geo.js";

const ENV = {
  ANALYTICS_ENABLED: "1",
  ANALYTICS_SALT: "s".repeat(48),
  GEOIP_CITY_DB: "/tmp/geodb-inexistente-pageview.mmdb",
};

function ctx(overrides = {}) {
  return {
    env: ENV,
    ip: "1.2.3.4",
    country: "CL",
    requestId: "req-1",
    body: { page: "/visor?x=1", session: "session-1", referrer: "https://example.cl/" },
    req: { headers: { "user-agent": "Mozilla/5.0 (X11; Linux x86_64)" } },
    ...overrides,
  };
}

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

const getDBFrom = (db) => async () => db;

test("un pageview válido inserta solo hashes y agregados", async () => {
  _resetGeoReaderForTests();
  _resetPageviewRateLimitForTests();
  const db = fakeDb();
  const result = await handlePageview(ctx(), { getDB: getDBFrom(db) });
  assert.equal(result.status, 204);
  assert.equal(db.calls.length, 1);
  assert.match(db.calls[0].sql, /INSERT INTO analytics\.page_views/);
  const params = db.calls[0].params;
  assert.equal(params[0], "/visor");
  assert.equal(params[2], "desktop");
  assert.equal(params[3], "CL");
  assert.equal(params[6].length, 16);
  assert.equal(params[7].length, 16);
  assert.equal(params[8], "req-1");
  assert.ok(params.every((value) => value !== "1.2.3.4"));
});

test("desactivado, DNT, bot, página inválida o sin sal no insertan", async () => {
  _resetPageviewRateLimitForTests();
  _resetGeoReaderForTests();
  const disabled = fakeDb();
  await handlePageview(ctx({ env: { ...ENV, ANALYTICS_ENABLED: "0" } }), {
    getDB: getDBFrom(disabled),
  });
  assert.equal(disabled.calls.length, 0);

  const dnt = fakeDb();
  await handlePageview(ctx({ req: { headers: { dnt: "1", "user-agent": "UA" } } }), {
    getDB: getDBFrom(dnt),
  });
  assert.equal(dnt.calls.length, 0);

  const bot = fakeDb();
  await handlePageview(
    ctx({ req: { headers: { "user-agent": "Googlebot/2.1" } } }),
    { getDB: getDBFrom(bot) }
  );
  assert.equal(bot.calls.length, 0);

  const badPage = fakeDb();
  await handlePageview(ctx({ body: { page: "/admin.html" } }), {
    getDB: getDBFrom(badPage),
  });
  assert.equal(badPage.calls.length, 0);

  const noSalt = fakeDb();
  await handlePageview(ctx({ env: { ...ENV, ANALYTICS_SALT: "" } }), {
    getDB: getDBFrom(noSalt),
  });
  assert.equal(noSalt.calls.length, 0);
});

test("si la base falla el pageview igual responde 204", async () => {
  _resetPageviewRateLimitForTests();
  _resetGeoReaderForTests();
  const result = await handlePageview(ctx(), {
    getDB: async () => {
      throw new Error("db down");
    },
  });
  assert.equal(result.status, 204);
});
