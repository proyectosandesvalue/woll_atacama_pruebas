import { test } from "node:test";
import assert from "node:assert/strict";

import {
  extractAgrometFecha,
  fetchAgrometHtml,
  parseAgrometFecha,
  runAgrometEndpoint,
  summarizeAgrometResults,
} from "../adapters/agromet.js";

const HTML = `
<p><text class='ul_texto ul_lect_text'>Última lectura de:</text>
<span id='span_fecha_ultima_lectura' class='ul_texto ul_fecha parpadea' title='ATENCION: La fecha de la última lectura es demasiado antigua'><img src='files/icons/attention.svg' width='18' height='18'/> 25/11/2026 03:00</span></p>
<text class='ul_texto ul_estacion'>La Copa</text>
<text class='ul_texto ul_temp_actual' title='Temp. promedio aire'>16,6 °C</text>
<td title='Temp. Máxima'>16,9 °C</td>
<td title='Temp. Mínima'>16,3 °C</td>
<td title='Precipitación horaria'>0,0 mm</td>
<td title='Veloc. máx. viento'>1,1 m/s</td>
<td title='Dirección del viento'>210 °</td>
<td title='Radiación solar máx.'>0,0 W/m²</td>
<td title='Humed. rel. promedio'>80,4 %</td>
<td title='Presión atmosférica'>989,0 mbar</td>
`;

test("parsea la fecha de Agromet en varios formatos", () => {
  assert.equal(parseAgrometFecha("25/11/2026 03:00"), "2026-11-25T06:00:00.000Z");
  assert.equal(
    parseAgrometFecha("25-11-2026 03:00:00"),
    "2026-11-25T06:00:00.000Z"
  );
  assert.equal(parseAgrometFecha("2026-11-25 03:00"), "2026-11-25T06:00:00.000Z");
  assert.equal(
    parseAgrometFecha("25 de noviembre de 2026, 03:00"),
    "2026-11-25T06:00:00.000Z"
  );
  assert.equal(parseAgrometFecha("sin fecha"), null);
  assert.equal(parseAgrometFecha(""), null);
});

test("usa el offset de invierno cuando corresponde", () => {
  // Julio en Chile continental es UTC-04.
  assert.equal(parseAgrometFecha("01/07/2026 10:00"), "2026-07-01T14:00:00.000Z");
});

test("extrae la fecha aunque venga precedida por un icono", () => {
  const fecha = extractAgrometFecha(HTML);
  assert.equal(fecha.text, "25/11/2026 03:00");
  assert.equal(fecha.staleHint, true);
});

test("guarda entity_name y valores de la estación", async () => {
  const calls = [];
  const db = {
    rpc: async (name, params) => {
      calls.push({ name, params });
    },
  };

  const result = await runAgrometEndpoint(
    db,
    { id: "agromet", nombre: "Agromet" },
    { params: { ema_id: "582", codigo_entidad: "AGROMET_582" } },
    {
      fetchHtml: async () => HTML,
      now: Date.parse("2026-11-25T06:05:00Z"),
      staleHours: 24,
    }
  );

  assert.equal(result.loaded, 9);
  assert.equal(result.hourlyLoaded, 1);
  assert.equal(result.stale, false);
  assert.equal(result.stationName, "La Copa");
  assert.equal(result.lastReadingAt, "2026-11-25T06:00:00.000Z");
  assert.equal(calls.length, 10);
  assert.equal(calls[0].name, "ingest_upsert_value");
  assert.equal(calls[0].params.p_entity_name, "La Copa");
  assert.equal(calls[0].params.p_entity_id, "estacion:AGROMET_582");
  assert.equal(calls[0].params.p_period_start, "2026-11-25T03:00:00-03:00");
  assert.equal(calls[0].params.p_period_end, "2026-11-25T03:00:00-03:00");

  const hourly = calls.find(
    (call) => call.name === "ingest_upsert_station_hourly"
  );
  assert.ok(hourly, "debe guardar el detalle horario");
  assert.equal(hourly.params.p_observed_at, "2026-11-25T06:00:00.000Z");
  assert.equal(hourly.params.p_payload.temp_avg, 16.6);
  assert.equal(hourly.params.p_payload.temp_max, 16.9);
  assert.equal(hourly.params.p_payload.presion, 989);
  assert.equal(hourly.params.p_metadata.last_reading_at, "2026-11-25T06:00:00.000Z");
});

test("marca la estación como desactualizada sin lanzar error", async () => {
  const db = { rpc: async () => {} };
  const result = await runAgrometEndpoint(
    db,
    { id: "agromet" },
    { params: { ema_id: "582", codigo_entidad: "AGROMET_582" } },
    {
      fetchHtml: async () => HTML,
      now: Date.parse("2026-11-29T00:00:00Z"),
      staleHours: 24,
    }
  );

  assert.equal(result.stale, true);
  assert.equal(result.hourlyLoaded, 1);
  assert.equal(result.warnings.length, 1);
  assert.match(result.warnings[0], /Dato desactualizado/);
});

test("usa la fecha local de Chile, no la fecha UTC, como período", async () => {
  const calls = [];
  const db = {
    rpc: async (_name, params) => {
      calls.push(params);
    },
  };
  const eveningHtml = HTML.replace(
    "25/11/2026 03:00",
    "26/11/2026 22:00"
  );

  await runAgrometEndpoint(
    db,
    { id: "agromet" },
    { params: { ema_id: "582", codigo_entidad: "AGROMET_582" } },
    {
      fetchHtml: async () => eveningHtml,
      now: Date.parse("2026-11-27T01:05:00Z"),
      staleHours: 24,
    }
  );

  // 26/11/2026 22:00 en Chile es 27/11/2026 01:00 UTC.
  assert.equal(calls[0].p_period_start, "2026-11-26T22:00:00-03:00");
  const hourly = calls.find((call) => call.p_observed_at);
  assert.equal(hourly.p_observed_at, "2026-11-27T01:00:00.000Z");
});

test("reintenta con backoff y luego falla con contexto", async () => {
  let attempts = 0;
  const html = await fetchAgrometHtml("8", {
    retries: 2,
    retryDelayMs: 10,
    request: async () => {
      attempts += 1;
      if (attempts < 3) {
        const error = new Error("Timeout de 20 s");
        error.agrometCode = "timeout";
        throw error;
      }
      return "<html>ok</html>";
    },
    sleep: async () => {},
    logger: { warn() {} },
  });
  assert.equal(html, "<html>ok</html>");
  assert.equal(attempts, 3);

  await assert.rejects(
    fetchAgrometHtml("8", {
      retries: 2,
      retryDelayMs: 10,
      request: async () => {
        const error = new Error("Timeout de 20 s");
        error.agrometCode = "timeout";
        throw error;
      },
      sleep: async () => {},
      logger: { warn() {} },
    }),
    (error) => {
      assert.match(error.message, /3 intentos/);
      assert.equal(error.agrometCode, "timeout");
      return true;
    }
  );
});

test("resume la corrida Agromet y define el código de salida", () => {
  const success = summarizeAgrometResults([
    { status: "ok", loaded: 8 },
    { status: "ok", loaded: 9 },
  ]);
  assert.equal(success.status, "success");
  assert.equal(success.loaded, 17);
  assert.equal(success.exitCode, 0);

  const partial = summarizeAgrometResults([
    { status: "ok", loaded: 8 },
    { status: "stale", loaded: 8 },
    { status: "failed", loaded: 0 },
  ]);
  assert.equal(partial.status, "partial");
  assert.equal(partial.stale, 1);
  assert.equal(partial.failed, 1);
  assert.equal(partial.exitCode, 2);

  const failed = summarizeAgrometResults([
    { status: "failed", loaded: 0 },
    { status: "failed", loaded: 0 },
  ]);
  assert.equal(failed.status, "failed");
  assert.equal(failed.exitCode, 1);

  const empty = summarizeAgrometResults([]);
  assert.equal(empty.status, "failed");
  assert.equal(empty.exitCode, 1);
});
