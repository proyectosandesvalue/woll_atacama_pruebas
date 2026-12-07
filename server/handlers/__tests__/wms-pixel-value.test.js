import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";

import { handleWmsPixelValue } from "../wms-pixel-value.js";
import { _resetTokenCache } from "../../copernicus/statistics.js";
import { _resetPixelCache } from "../../copernicus/pixel-cache.js";
import { _resetProxyRateLimiter } from "../../proxy/rate-limiter.js";

const ENV = {
  COPERNICUS_CLIENT_ID: "client",
  COPERNICUS_CLIENT_SECRET: "secret",
};

beforeEach(() => {
  _resetTokenCache();
  _resetProxyRateLimiter();
  _resetPixelCache();
});

function statsResponse({ mean = 0.42, from = "2025-01-15" } = {}) {
  return {
    data: [
      {
        interval: { from: `${from}T00:00:00Z`, to: `${from}T23:59:59Z` },
        outputs: {
          index: {
            bands: {
              B0: {
                stats: {
                  mean,
                  min: 0.3,
                  max: 0.55,
                  stDev: 0.05,
                  sampleCount: 4,
                  noDataCount: 0,
                },
              },
            },
          },
        },
      },
    ],
  };
}

function fetchMock(payload) {
  const calls = [];
  const fetchImpl = async (url, opts) => {
    calls.push({ url: String(url), opts });
    if (String(url).includes("protocol/openid-connect/token")) {
      return {
        ok: true,
        json: async () => ({ access_token: "token-123", expires_in: 3600 }),
      };
    }
    return { ok: true, json: async () => payload };
  };
  return { fetchImpl, calls };
}

test("wms-pixel-value exige layer_id y coordenadas", async () => {
  _resetProxyRateLimiter();
  const noLayer = await handleWmsPixelValue({ lat: -27, lon: -70 }, { env: ENV });
  assert.equal(noLayer.status, 400);
  assert.match(noLayer.body.error, /layer_id/);

  const noCoords = await handleWmsPixelValue(
    { layer_id: "copernicus_ndvi" },
    { env: ENV }
  );
  assert.equal(noCoords.status, 400);
  assert.match(noCoords.body.error, /lat\/lon/);
});

test("wms-pixel-value rechaza capas desconocidas o sin fórmula", async () => {
  _resetProxyRateLimiter();
  const unknown = await handleWmsPixelValue(
    { layer_id: "no_existe", lat: -27, lon: -70 },
    { env: ENV }
  );
  assert.equal(unknown.status, 404);

  const rgb = await handleWmsPixelValue(
    { layer_id: "copernicus_true_color_s2l2a", lat: -27, lon: -70 },
    { env: ENV }
  );
  assert.equal(rgb.status, 400);
  assert.match(rgb.body.error, /valor numérico/);
});

test("wms-pixel-value devuelve el valor numérico del buffer", async () => {
  _resetTokenCache();
  _resetProxyRateLimiter();
  const { fetchImpl, calls } = fetchMock(statsResponse());

  const out = await handleWmsPixelValue(
    {
      layer_id: "copernicus_ndvi",
      lat: -27.36,
      lon: -70.33,
      date: "2025-01-15",
    },
    { fetchImpl, env: ENV, ip: "success" }
  );

  assert.equal(out.status, 200);
  assert.equal(out.body.ok, true);
  assert.equal(out.body.indicator, "NDVI");
  assert.equal(out.body.value, 0.42);
  assert.equal(out.body.min, 0.3);
  assert.equal(out.body.max, 0.55);
  assert.equal(out.body.sampleCount, 4);
  assert.equal(out.body.date, "2025-01-15");
  assert.equal(out.body.buffer_m, 10);
  assert.equal(calls.length, 2);
  assert.match(calls[1].opts.body, /B08/);
  assert.match(calls[1].opts.body, /B04/);
});

test("wms-pixel-value informa cuando no hay dato", async () => {
  _resetTokenCache();
  _resetProxyRateLimiter();
  const { fetchImpl } = fetchMock({ data: [] });

  const out = await handleWmsPixelValue(
    { layer_id: "copernicus_ndvi", lat: -27.36, lon: -70.33 },
    { fetchImpl, env: ENV, ip: "no-data" }
  );

  assert.equal(out.status, 200);
  assert.equal(out.body.ok, true);
  assert.equal(out.body.value, null);
  assert.match(out.body.message, /Sin dato numérico/);
});

test("wms-pixel-value aplica rate limit por IP", async () => {
  _resetProxyRateLimiter();
  const env = {
    ...ENV,
    WMS_PIXEL_RATE_LIMIT_PER_MIN: "1",
    WMS_PIXEL_RATE_LIMIT_BURST: "1",
  };

  const first = await handleWmsPixelValue({}, { env, ip: "rate-test" });
  assert.equal(first.status, 400);

  const second = await handleWmsPixelValue({}, { env, ip: "rate-test" });
  assert.equal(second.status, 429);
  assert.ok(Number(second.headers["Retry-After"]) >= 1);
});

test("wms-pixel-value cachea la segunda consulta del mismo punto", async () => {
  const { fetchImpl, calls } = fetchMock(statsResponse());

  const first = await handleWmsPixelValue(
    {
      layer_id: "copernicus_ndvi",
      lat: -27.36,
      lon: -70.33,
      date: "2025-01-15",
    },
    { fetchImpl, env: ENV, ip: "cache-test", now: new Date("2025-02-01") }
  );
  assert.equal(first.status, 200);
  assert.equal(first.headers["X-Pixel-Cache"], "MISS");
  assert.equal(calls.length, 2);

  const second = await handleWmsPixelValue(
    {
      layer_id: "copernicus_ndvi",
      lat: -27.3600001,
      lon: -70.3300001,
      date: "2025-01-15",
    },
    { fetchImpl, env: ENV, ip: "cache-test", now: new Date("2025-02-01") }
  );
  assert.equal(second.status, 200);
  assert.equal(second.headers["X-Pixel-Cache"], "HIT");
  assert.equal(second.body.value, 0.42);
  assert.equal(calls.length, 2);
});

test("wms-pixel-value responde 503 si faltan credenciales", async () => {
  _resetTokenCache();
  _resetProxyRateLimiter();
  const out = await handleWmsPixelValue(
    { layer_id: "copernicus_ndvi", lat: -27.36, lon: -70.33 },
    { env: {}, ip: "no-credentials" }
  );
  assert.equal(out.status, 503);
  assert.match(out.body.error, /no está configurado/);
});
