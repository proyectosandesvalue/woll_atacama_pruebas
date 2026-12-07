/**
 * scripts/smoke-pixel.mjs
 *
 * Smoke test del valor numérico del píxel Copernicus
 * (`GET /api/wms-pixel-value`). No levanta el servidor: llama al handler con
 * las variables de entorno actuales.
 *
 * Uso:
 *   npm run smoke:pixel
 *   npm run smoke:pixel -- --layer copernicus_mdmi --lat -27.36 --lon -70.33
 *   npm run smoke:pixel -- --date 2025-01-15
 *   npm run smoke:pixel -- --json
 *
 * Requiere COPERNICUS_CLIENT_ID/COPERNICUS_CLIENT_SECRET o, por
 * compatibilidad, CLIENT_ID/CLIENT_SECRET.
 * Sale con código 0 si hay valor numérico; != 0 si falta configuración,
 * no hay dato o falla la API.
 */

import { handleWmsPixelValue } from "../server/handlers/wms-pixel-value.js";

const args = process.argv.slice(2);
const opts = {
  layer: "copernicus_ndvi",
  lat: -27.36,
  lon: -70.33,
  date: null,
  bufferM: 10,
  json: false,
};

for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === "--layer") opts.layer = args[++i];
  else if (arg === "--lat") opts.lat = Number(args[++i]);
  else if (arg === "--lon") opts.lon = Number(args[++i]);
  else if (arg === "--date") opts.date = args[++i];
  else if (arg === "--buffer") opts.bufferM = Number(args[++i]);
  else if (arg === "--json") opts.json = true;
  else if (arg === "--help" || arg === "-h") {
    console.log(
      "Uso: npm run smoke:pixel -- [--layer copernicus_ndvi] [--lat -27.36] " +
        "[--lon -70.33] [--date YYYY-MM-DD] [--buffer 10] [--json]"
    );
    process.exit(0);
  } else {
    console.error(`Argumento desconocido: ${arg}`);
    process.exit(2);
  }
}

const clientId =
  process.env.COPERNICUS_CLIENT_ID || process.env.CLIENT_ID;
const clientSecret =
  process.env.COPERNICUS_CLIENT_SECRET || process.env.CLIENT_SECRET;
if (!clientId || !clientSecret) {
  console.error(
    "✗ Faltan COPERNICUS_CLIENT_ID/CLIENT_ID y/o COPERNICUS_CLIENT_SECRET/CLIENT_SECRET en el entorno."
  );
  console.error(
    "  Agrégalas en .env.staging y corre: npm run smoke:pixel"
  );
  process.exit(1);
}

const query = {
  layer_id: opts.layer,
  lat: opts.lat,
  lon: opts.lon,
  buffer_m: opts.bufferM,
};
if (opts.date) query.date = opts.date;

const start = Date.now();
const result = await handleWmsPixelValue(query, {
  env: process.env,
  ip: "smoke-pixel",
  now: new Date(),
});
const ms = Date.now() - start;

if (opts.json) {
  console.log(JSON.stringify({ status: result.status, ...result.body }, null, 2));
}

if (result.status !== 200 || !result.body?.ok) {
  console.error(`✗ HTTP ${result.status}: ${result.body?.error || "sin detalle"}`);
  process.exit(1);
}

if (!Number.isFinite(Number(result.body.value))) {
  console.error(`✗ Sin dato: ${result.body.message || "sin detalle"}`);
  process.exit(1);
}

if (!opts.json) {
  const b = result.body;
  console.log(
    `✓ ${b.layer_id} · ${b.indicator} = ${Number(b.value).toFixed(3)} (${b.date})`
  );
  console.log(
    `  buffer ${b.buffer_m} m · ${b.sampleCount} píxeles · ` +
      `min ${Number(b.min).toFixed(3)} · max ${Number(b.max).toFixed(3)} · ` +
      `stDev ${Number(b.stDev).toFixed(3)}`
  );
  console.log(`  caché: ${result.headers?.["X-Pixel-Cache"] || "n/d"} · ${ms} ms`);
}
process.exit(0);
