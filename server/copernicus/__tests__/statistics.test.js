import test from "node:test";
import assert from "node:assert/strict";

import {
  INDEX_SPECS,
  buildStatisticsBody,
  getAccessToken,
  getStatistics,
  normalizeStatisticsResponse,
  _resetTokenCache,
} from "../statistics.js";

const GEOMETRY = {
  type: "Polygon",
  coordinates: [
    [
      [-70, -27],
      [-69, -27],
      [-69, -26],
      [-70, -26],
      [-70, -27],
    ],
  ],
};

test("el catálogo de estadísticas cubre los índices con fórmula", () => {
  assert.equal(Object.keys(INDEX_SPECS).length, 16);
  assert.ok(INDEX_SPECS.copernicus_ndvi);
  assert.ok(INDEX_SPECS.copernicus_ndwi);
  assert.ok(INDEX_SPECS.copernicus_moisture_index);
  assert.ok(INDEX_SPECS.copernicus_mdmi);
});

test("buildStatisticsBody arma un request NDVI válido", () => {
  const body = buildStatisticsBody({
    layerId: "copernicus_ndvi",
    geometry: GEOMETRY,
    from: "2025-01-01",
    to: "2025-03-31",
    maxcc: 20,
  });
  assert.equal(body.input.data[0].type, "sentinel-2-l2a");
  assert.equal(body.input.data[0].dataFilter.maxCloudCoverage, 20);
  assert.equal(body.aggregation.aggregationInterval.of, "P1M");
  assert.equal(body.aggregation.resx, undefined);
  assert.equal(body.aggregation.resy, undefined);
  assert.equal(body.calculations.default.histograms.default.nBins, 20);
  assert.equal(
    body.calculations.default.histograms.default.lowEdge,
    undefined
  );
  assert.match(body.aggregation.evalscript, /B08 - s\.B04/);
  assert.equal(body.input.bounds.properties.crs.includes("EPSG/0/4326"), true);
});

test("buildStatisticsBody convierte la resolución de metros a grados", () => {
  const body = buildStatisticsBody({
    layerId: "copernicus_ndvi",
    geometry: GEOMETRY,
    from: "2025-01-01",
    to: "2025-01-31",
    resolutionM: 10,
  });
  assert.ok(Math.abs(body.aggregation.resx - 10 / 111320) < 1e-12);
  assert.equal(body.aggregation.resx, body.aggregation.resy);
});

test("buildStatisticsBody incluye el día completo en el rango", () => {
  const body = buildStatisticsBody({
    layerId: "copernicus_ndvi",
    geometry: GEOMETRY,
    from: "2025-03-28",
    to: "2025-03-28",
    interval: "P1D",
  });
  assert.equal(body.aggregation.timeRange.from, "2025-03-28T00:00:00Z");
  assert.equal(body.aggregation.timeRange.to, "2025-03-29T00:00:00Z");
  assert.equal(
    body.input.data[0].dataFilter.timeRange.to,
    "2025-03-29T00:00:00Z"
  );
});

test("buildStatisticsBody rechaza índices sin fórmula", () => {
  assert.throws(
    () =>
      buildStatisticsBody({
        layerId: "copernicus_true_color_s2l2a",
        geometry: GEOMETRY,
        from: "2025-01-01",
        to: "2025-03-31",
      }),
    /sin estadística numérica/
  );
});

test("NDMI usa B8A y MDMI usa B08", () => {
  const ndmi = buildStatisticsBody({
    layerId: "copernicus_moisture_index",
    geometry: GEOMETRY,
    from: "2025-01-01",
    to: "2025-01-31",
  });
  assert.match(ndmi.aggregation.evalscript, /s\.B8A - s\.B11/);

  const mdmi = buildStatisticsBody({
    layerId: "copernicus_mdmi",
    geometry: GEOMETRY,
    from: "2025-01-01",
    to: "2025-01-31",
  });
  assert.match(mdmi.aggregation.evalscript, /s\.B08 - s\.B11/);
});

test("normalizeStatisticsResponse calcula media ponderada y extremos", () => {
  const out = normalizeStatisticsResponse({
    data: [
      {
        interval: { from: "2025-01-01", to: "2025-01-31" },
        outputs: {
          index: {
            bands: {
              B0: {
                stats: {
                  mean: 0.4,
                  min: 0.2,
                  max: 0.6,
                  stDev: 0.1,
                  sampleCount: 100,
                  noDataCount: 0,
                },
              },
            },
          },
        },
      },
      {
        interval: { from: "2025-02-01", to: "2025-02-28" },
        outputs: {
          index: {
            bands: {
              B0: {
                stats: {
                  mean: 0.6,
                  min: 0.3,
                  max: 0.8,
                  stDev: 0.1,
                  sampleCount: 300,
                  noDataCount: 0,
                },
              },
            },
          },
        },
      },
    ],
  });
  assert.equal(out.series.length, 2);
  assert.equal(out.mean, 0.55);
  assert.equal(out.min, 0.2);
  assert.equal(out.max, 0.8);
  assert.equal(out.sampleCount, 400);
});

test("normalizeStatisticsResponse calcula umbrales desde histograma", () => {
  const out = normalizeStatisticsResponse(
    {
      data: [
        {
          interval: { from: "2025-01-01", to: "2025-01-31" },
          outputs: {
            index: {
              bands: {
                B0: {
                  stats: {
                    mean: 0.5,
                    min: 0,
                    max: 0.8,
                    stDev: 0.2,
                    sampleCount: 100,
                    noDataCount: 0,
                  },
                  histogram: {
                    bins: [
                      { lowEdge: 0, highEdge: 0.5, count: 30 },
                      { lowEdge: 0.5, highEdge: 0.8, count: 70 },
                    ],
                    overflowCount: 0,
                    underflowCount: 0,
                  },
                },
              },
            },
          },
        },
      ],
    },
    [0.6]
  );

  assert.equal(out.thresholds.length, 1);
  assert.equal(out.thresholds[0].value, 0.6);
  assert.equal(out.thresholds[0].above_pct, 46.67);
  assert.equal(out.thresholds[0].below_pct, 53.33);
  assert.equal(out.histogram.length, 2);
});

test("normalizeStatisticsResponse descarta intervalos sin píxeles", () => {
  const out = normalizeStatisticsResponse({
    data: [
      {
        interval: { from: "2025-01-01", to: "2025-01-31" },
        outputs: {
          index: {
            bands: {
              B0: {
                stats: {
                  mean: 0,
                  min: 0,
                  max: 0,
                  stDev: 0,
                  sampleCount: 0,
                  noDataCount: 100,
                },
              },
            },
          },
        },
      },
      {
        interval: { from: "2025-02-01", to: "2025-02-28" },
        outputs: {
          index: {
            bands: {
              B0: {
                stats: {
                  mean: 0.5,
                  min: 0.4,
                  max: 0.6,
                  stDev: 0.1,
                  sampleCount: 20,
                  noDataCount: 0,
                },
              },
            },
          },
        },
      },
    ],
  });

  assert.equal(out.series.length, 1);
  assert.equal(out.mean, 0.5);
  assert.equal(out.sampleCount, 20);
});

test("getAccessToken acepta CLIENT_ID/CLIENT_SECRET por compatibilidad", async () => {
  _resetTokenCache();
  const calls = [];
  const fetchImpl = async (url, opts) => {
    calls.push({ url: String(url), opts });
    return {
      ok: true,
      json: async () => ({ access_token: "legacy-token", expires_in: 3600 }),
    };
  };

  const token = await getAccessToken({
    env: { CLIENT_ID: "legacy", CLIENT_SECRET: "legacy-secret" },
    fetchImpl,
    now: 1000,
  });

  assert.equal(token, "legacy-token");
  assert.equal(calls.length, 1);
  assert.match(String(calls[0].opts.body), /client_id=legacy/);
});

test("getStatistics pide token y consulta Statistical API", async () => {
  _resetTokenCache();
  const calls = [];
  const fetchImpl = async (url, opts) => {
    calls.push({ url: String(url), opts });
    if (String(url).includes("protocol/openid-connect/token")) {
      return {
        ok: true,
        json: async () => ({ access_token: "token-123", expires_in: 3600 }),
      };
    }
    return {
      ok: true,
      json: async () => ({
        data: [
          {
            interval: { from: "2025-01-01", to: "2025-01-31" },
            outputs: {
              index: {
                bands: {
                  B0: {
                    stats: {
                      mean: 0.5,
                      min: 0.1,
                      max: 0.9,
                      stDev: 0.2,
                      sampleCount: 10,
                      noDataCount: 0,
                    },
                  },
                },
              },
            },
          },
        ],
      }),
    };
  };

  const out = await getStatistics({
    layerId: "copernicus_ndvi",
    geometry: GEOMETRY,
    from: "2025-01-01",
    to: "2025-01-31",
    env: {
      COPERNICUS_CLIENT_ID: "client",
      COPERNICUS_CLIENT_SECRET: "secret",
    },
    fetchImpl,
    now: 1000,
  });

  assert.equal(out.mean, 0.5);
  assert.equal(calls.length, 2);
  assert.match(calls[0].url, /identity\.dataspace\.copernicus\.eu/);
  assert.match(calls[1].url, /statistics\/v1/);
  assert.equal(calls[1].opts.headers.Authorization, "Bearer token-123");
  assert.match(calls[1].opts.body, /sentinel-2-l2a/);
});
