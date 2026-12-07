/**
 * Resolución geográfica local para analítica (Sprint 51).
 *
 * Usa una base MMDB local (DB-IP Lite City por defecto, GeoLite2 opcional).
 * No llama a servicios externos y nunca registra la IP. Si la base no existe,
 * cae al país que ya entrega `getCountryFromRequest` por headers.
 */
import { existsSync, readFileSync } from "node:fs";
import { Reader } from "mmdb-lib";

const DEFAULT_DB_PATH = "/app/data/geoip/city.mmdb";
let cachedReader = null;
let cachedPath = null;
let warned = false;

function dbPath() {
  return String(process.env.GEOIP_CITY_DB || DEFAULT_DB_PATH);
}

function getReader() {
  const path = dbPath();
  if (cachedReader && cachedPath === path) return cachedReader;
  cachedPath = path;
  cachedReader = null;
  if (!existsSync(path)) {
    if (!warned) {
      warned = true;
      console.warn(
        `[analytics:geo] no existe la base GeoIP (${path}); se usará solo país por headers.`
      );
    }
    return null;
  }
  try {
    cachedReader = new Reader(readFileSync(path));
    return cachedReader;
  } catch (err) {
    if (!warned) {
      warned = true;
      console.warn(
        `[analytics:geo] no se pudo leer la base GeoIP (${path}):`,
        err?.message || err
      );
    }
    return null;
  }
}

function localizedName(value) {
  if (!value) return null;
  if (typeof value === "string") return value;
  const names = value.names;
  if (!names || typeof names !== "object") return null;
  return names.es || names.en || null;
}

function normalizeCountry(value) {
  const code = String(value || "").trim().toUpperCase();
  return /^[A-Z]{2}$/.test(code) ? code : null;
}

function recordToGeo(record) {
  if (!record || typeof record !== "object") return null;
  const country = normalizeCountry(
    record.country?.iso_code || record.registered_country?.iso_code
  );
  const subdivision = Array.isArray(record.subdivisions)
    ? record.subdivisions[0]
    : null;
  const region = localizedName(subdivision) || localizedName(record.region);
  const city = localizedName(record.city);
  return {
    country,
    region: region || null,
    city: city || null,
  };
}

/**
 * @param {string|undefined} ip
 * @param {{ country?: string|null, reader?: { get: Function }|null }} [opts]
 * @returns {{ country: string|null, region: string|null, city: string|null, source: "dbip"|"geolite2"|"headers"|"none" }}
 */
export function resolveGeo(ip, { country = null, reader = null } = {}) {
  const fallback = normalizeCountry(country);
  let record = null;
  const db = reader || getReader();
  if (db && ip) {
    try {
      record = db.get(String(ip));
    } catch {
      record = null;
    }
  }

  const geo = recordToGeo(record);
  if (geo?.country || geo?.region || geo?.city) {
    return {
      country: geo.country || fallback,
      region: geo.region || null,
      city: geo.city || null,
      source: process.env.GEOIP_CITY_SOURCE === "geolite2" ? "geolite2" : "dbip",
    };
  }

  return {
    country: fallback,
    region: null,
    city: null,
    source: fallback ? "headers" : "none",
  };
}

/** Solo para tests. */
export function _resetGeoReaderForTests() {
  cachedReader = null;
  cachedPath = null;
  warned = false;
}
