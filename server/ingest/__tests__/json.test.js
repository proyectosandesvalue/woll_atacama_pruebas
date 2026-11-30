import { test } from "node:test";
import assert from "node:assert/strict";

import { runJsonEndpoint } from "../adapters/json.js";

function endpoint(overrides = {}) {
  return {
    id: "test:json",
    format: "json",
    json_path: "$.data[*]",
    method: "GET",
    params: {},
    auth_type: "none",
    auth_config: {},
    entity_mapping: {
      type: "estacion",
      name_field: "nombre",
      id_template: "estacion:{codigo}",
    },
    period_mapping: {
      format: "YYYY-MM-DD HH:mm:ss",
      start_field: "momento",
      end_field: "momento",
    },
    value_mapping: {
      temp_avg: {
        field: "temperatura",
        indicator: "temp_avg",
        unit: "°C",
      },
      viento_vel: {
        field: "viento",
        indicator: "viento_vel",
        unit: "kt",
        factor: 1.94384,
      },
    },
    ...overrides,
  };
}

function response(record) {
  return {
    ok: true,
    json: async () => ({ data: [record] }),
  };
}

test("guarda el valor diario y el detalle horario con factor aplicado", async () => {
  const calls = [];
  const db = {
    rpc: async (name, params) => {
      calls.push({ name, params });
    },
  };

  const result = await runJsonEndpoint(
    db,
    { id: "test", url_base: "https://example.test" },
    endpoint(),
    {
      fetchImpl: async () =>
        response({
          codigo: "X",
          nombre: "Estación X",
          momento: "2026-11-30 04:40:00",
          temperatura: 20.5,
          viento: 3,
        }),
    }
  );

  assert.equal(result.loaded, 2);
  assert.equal(result.hourlyLoaded, 1);
  assert.equal(result.errors.length, 0);

  const daily = calls.filter((call) => call.name === "ingest_upsert_value");
  assert.equal(daily.length, 2);
  assert.equal(daily[0].params.p_period_start, "2026-11-30T04:40:00.000Z");
  assert.equal(daily[1].params.p_value, 3 * 1.94384);

  const hourly = calls.find(
    (call) => call.name === "ingest_upsert_station_hourly"
  );
  assert.ok(hourly, "debe guardar el detalle horario");
  assert.equal(hourly.params.p_source_id, "test");
  assert.equal(hourly.params.p_entity_id, "estacion:X");
  assert.equal(hourly.params.p_entity_name, "Estación X");
  assert.equal(hourly.params.p_observed_at, "2026-11-30T04:40:00.000Z");
  assert.deepEqual(hourly.params.p_payload, {
    temp_avg: 20.5,
    viento_vel: 3 * 1.94384,
  });
  assert.equal(hourly.params.p_metadata.endpoint_id, "test:json");
});

test("si falla el detalle horario, conserva el valor diario y reporta el error", async () => {
  const db = {
    rpc: async (name) => {
      if (name === "ingest_upsert_station_hourly") {
        throw new Error("tabla no disponible");
      }
    },
  };

  const result = await runJsonEndpoint(
    db,
    { id: "test", url_base: "https://example.test" },
    endpoint(),
    {
      fetchImpl: async () =>
        response({
          codigo: "X",
          nombre: "Estación X",
          momento: "2026-11-30 04:40:00",
          temperatura: 20.5,
          viento: 3,
        }),
    }
  );

  assert.equal(result.loaded, 2);
  assert.equal(result.hourlyLoaded, 0);
  assert.equal(result.errors.length, 1);
  assert.match(result.errors[0], /Detalle horario/);
});

test("no guarda detalle horario si el período es estático", async () => {
  const calls = [];
  const db = {
    rpc: async (name) => {
      calls.push(name);
    },
  };

  const result = await runJsonEndpoint(
    db,
    { id: "test", url_base: "https://example.test" },
    endpoint({
      period_mapping: { format: "static" },
      value_mapping: {
        temp_avg: {
          field: "temperatura",
          indicator: "temp_avg",
          unit: "°C",
          period_start: "2026-11-30",
          period_end: "2026-11-30",
        },
      },
    }),
    {
      fetchImpl: async () =>
        response({
          codigo: "X",
          nombre: "Estación X",
          temperatura: 20.5,
        }),
    }
  );

  assert.equal(result.loaded, 1);
  assert.equal(result.hourlyLoaded, 0);
  assert.ok(!calls.includes("ingest_upsert_station_hourly"));
});
