#!/usr/bin/env node
/**
 * Descarga y valida la base GeoIP de ciudad para la analítica.
 *
 * Uso:
 *   node scripts/update-geoip-city.mjs
 *   node scripts/update-geoip-city.mjs --source dbip --month 2026-12
 *   node scripts/update-geoip-city.mjs --source geolite2 --out data/geoip/city.mmdb
 *
 * DB-IP Lite City: gratuita, sin cuenta, CC BY 4.0 con atribución.
 * GeoLite2 City: requiere MAXMIND_LICENSE_KEY.
 *
 * El archivo final no se versiona: vive en data/geoip/ y se monta en el
 * contenedor api. Conserva la versión anterior como city.mmdb.prev.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";
import { Reader } from "mmdb-lib";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);

function option(name, fallback = "") {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
}

function has(flag) {
  return args.includes(flag);
}

if (has("--help") || has("-h")) {
  console.log(
    "Uso: node scripts/update-geoip-city.mjs [--source dbip|geolite2] [--month YYYY-MM] [--out ruta] [--dry-run]"
  );
  process.exit(0);
}

const source = option("--source", process.env.GEOIP_CITY_SOURCE || "dbip-lite");
const month = option("--month", new Date().toISOString().slice(0, 7));
const out = path.resolve(
  ROOT,
  option("--out", process.env.GEOIP_CITY_DB || "data/geoip/city.mmdb")
);
const dryRun = has("--dry-run");

function monthDbIp() {
  return `https://download.db-ip.com/free/dbip-city-lite-${month}.mmdb.gz`;
}

function maxMindUrl() {
  const key = process.env.MAXMIND_LICENSE_KEY;
  if (!key) throw new Error("Falta MAXMIND_LICENSE_KEY para GeoLite2.");
  return (
    "https://download.maxmind.com/app/geoip_download" +
    `?edition_id=GeoLite2-City&license_key=${encodeURIComponent(key)}&suffix=tar.gz`
  );
}

async function download(url, label) {
  console.log(`[geoip] descargando ${label}…`);
  const response = await fetch(url, {
    headers: { "user-agent": "woll-atacama-analytics/1.0" },
  });
  if (!response.ok) {
    throw new Error(`${label} respondió ${response.status}.`);
  }
  return Buffer.from(await response.arrayBuffer());
}

function validateMmdb(buffer) {
  const reader = new Reader(buffer);
  if (!reader || typeof reader.get !== "function") {
    throw new Error("El archivo no es un MMDB válido.");
  }
}

let database;
if (source === "dbip-lite" || source === "dbip") {
  const url = monthDbIp();
  if (dryRun) {
    console.log(url);
    process.exit(0);
  }
  const gz = await download(url, `DB-IP Lite ${month}`);
  database = gunzipSync(gz);
} else if (source === "geolite2") {
  const url = maxMindUrl();
  if (dryRun) {
    console.log("(URL de MaxMind oculta porque contiene la licencia)");
    process.exit(0);
  }
  const tgz = await download(url, "GeoLite2 City");
  const tmp = path.join(ROOT, "data", "geoip", ".geolite2.tar.gz");
  mkdirSync(path.dirname(tmp), { recursive: true });
  writeFileSync(tmp, tgz);
  const dir = path.join(ROOT, "data", "geoip", ".geolite2");
  mkdirSync(dir, { recursive: true });
  execFileSync("tar", ["-xzf", tmp, "-C", dir]);
  const mmdb = findFile(dir, "GeoLite2-City.mmdb");
  if (!mmdb) throw new Error("No se encontró GeoLite2-City.mmdb en el tar.");
  database = readFileSync(mmdb);
} else {
  throw new Error(`Fuente no soportada: ${source}. Usa dbip-lite o geolite2.`);
}

if (!database || database.length < 1_000_000) {
  throw new Error("La base descargada es demasiado pequeña o está vacía.");
}
validateMmdb(database);

mkdirSync(path.dirname(out), { recursive: true });
if (existsSync(out)) renameSync(out, `${out}.prev`);
writeFileSync(out, database);

const hash = createHash("sha256").update(database).digest("hex");
console.log(`[geoip] OK ${out}`);
console.log(`[geoip] bytes=${database.length} sha256=${hash} source=${source}`);

function findFile(dir, name) {
  const entries = execFileSync("find", [dir, "-name", name, "-type", "f"], {
    encoding: "utf8",
  })
    .split("\n")
    .filter(Boolean);
  return entries[0] || null;
}
