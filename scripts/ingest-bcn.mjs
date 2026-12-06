#!/usr/bin/env node
/**
 * Ingesta curada de normas de BCN Ley Chile.
 *
 * Uso:
 *   node scripts/ingest-bcn.mjs --dry-run
 *   node scripts/ingest-bcn.mjs --dry-run --list rag/legal/agricultura.json
 *   node scripts/ingest-bcn.mjs --fetch --only codigo-de-aguas
 *   node scripts/ingest-bcn.mjs --fetch --publish
 *
 * Requiere `BCN_SECRET` para `--fetch`/`--publish`. El listado curado vive
 * en `rag/legal/norms.json` (agua) y `rag/legal/agricultura.json`; los textos
 * se escriben en `rag/inbox/legal/` y el manifiesto RAG se actualiza solo con
 * `--publish` y `license_cleared`.
 *
 * La API puede ser la legacy (`https://www.leychile.cl/servicio`, `secret`
 * en query) o la nueva (`BCN_API_BASE`, API-Key en header). Ajustar
 * `--auth-mode`/`BCN_AUTH_HEADER` cuando la BCN entregue la clave.
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { readManifest, writeManifest } from "../server/admin/rag-manifest.js";
import { getDB } from "../server/db/pool.js";
import { validateEntry } from "../server/rag/manifest.js";
import {
  buildManifestEntry,
  normalizeBcnJson,
  normalizeBcnXml,
  resolveIdFromSearchXml,
  validateLegalList,
} from "./lib/bcn.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LIST_PATH = path.join(ROOT, "rag/legal/norms.json");
const INDEX_PATH = path.join(ROOT, "rag/legal/index.json");
const INBOX_DIR = path.join(ROOT, "rag/inbox/legal");
const DEFAULT_BASE = "https://www.leychile.cl/servicio";
const EVENT = "bcn.ingest";

const args = process.argv.slice(2);

function has(flag) {
  return args.includes(flag);
}

function option(name, fallback = "") {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] !== undefined ? args[index + 1] : fallback;
}

function csv(name) {
  return String(option(name, ""))
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

function log(data) {
  console.log(JSON.stringify({ event: EVENT, ...data }));
}

function fail(message) {
  console.error(`[bcn] ${message}`);
  process.exit(2);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function sha256(text) {
  return createHash("sha256").update(text).digest("hex");
}

async function loadList() {
  const listPath = path.resolve(
    ROOT,
    option("--list", path.relative(ROOT, LIST_PATH))
  );
  const data = JSON.parse(await readFile(listPath, "utf8"));
  const validation = validateLegalList(data);
  if (!validation.ok) {
    console.error(`[bcn] el listado ${listPath} tiene errores:`);
    for (const error of validation.errors) console.error(`  - ${error}`);
    process.exit(1);
  }
  return { data, validation, listPath };
}

function printDryRun(data, validation, norms, listPath) {
  log({
    mode: "dry-run",
    list: path.relative(ROOT, listPath),
    dimension: data.dimension || null,
    stats: validation.stats,
    warnings: validation.warnings,
    norms: norms.map((norm) => ({
      slug: norm.slug,
      id_norma: norm.id_norma,
      verified: norm.verified,
      license_cleared: norm.license_cleared,
      category: norm.category,
      layers: norm.layers,
    })),
  });
  console.log(
    `[bcn] ${validation.stats.total} normas, ${validation.stats.verified} verificadas, ` +
      `${validation.stats.unresolved} por resolver, ${validation.stats.licenseCleared} con licencia marcada.`
  );
  console.log("[bcn] no se hizo red. Usa --fetch cuando BCN_SECRET esté configurado.");
}

function authHeaders(secret) {
  const mode = option("--auth-mode", process.env.BCN_AUTH_MODE || "query");
  if (mode === "header") {
    return {
      mode,
      headers: {
        [process.env.BCN_AUTH_HEADER || "X-Api-Key"]: secret,
      },
    };
  }
  if (mode === "bearer") {
    return { mode, headers: { Authorization: `Bearer ${secret}` } };
  }
  return { mode: "query", headers: {} };
}

async function request(url, { secret, retries = 2 } = {}) {
  const auth = authHeaders(secret);
  const finalUrl =
    auth.mode === "query"
      ? `${url}${url.includes("?") ? "&" : "?"}secret=${encodeURIComponent(secret)}`
      : url;

  let lastError = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(finalUrl, {
        headers: {
          "User-Agent": "WollAtacama/1.0 (https://wollatacama.cl)",
          ...auth.headers,
        },
        signal: AbortSignal.timeout(30_000),
      });

      if (response.status === 401 || response.status === 403) {
        throw new Error(
          "BCN rechazó la API Key (401/403). Revisa BCN_SECRET y el modo de autenticación."
        );
      }
      if (!response.ok) {
        throw new Error(`BCN HTTP ${response.status}`);
      }
      return await response.text();
    } catch (error) {
      lastError = error;
      if (attempt >= retries) break;
      await sleep(1_000 * 2 ** attempt);
    }
  }
  throw lastError;
}

async function resolveId(norm, { base, secret, delayMs }) {
  if (norm.id_norma) return norm.id_norma;
  if (!norm.bcn_query) {
    throw new Error("Sin id_norma ni bcn_query para resolver.");
  }

  const url = `${base}/61/?cadena=${encodeURIComponent(norm.bcn_query)}&cantidad=10`;
  const xml = await request(url, { secret });
  const id = resolveIdFromSearchXml(xml, norm);
  if (!id) {
    throw new Error(`No se encontró idNorma para "${norm.bcn_query}".`);
  }
  await sleep(delayMs);
  return id;
}

async function fetchNorm(norm, { base, secret, delayMs }) {
  const id = await resolveId(norm, { base, secret, delayMs });

  const jsonUrl = `${base}/7.2/?idNorma=${id}`;
  const jsonBody = await request(jsonUrl, { secret });
  await sleep(delayMs);

  try {
    const payload = JSON.parse(jsonBody);
    const normalized = normalizeBcnJson(payload);
    return { ...normalized, id: normalized.id || id, format: "json" };
  } catch {
    const xmlUrl = `${base}/7/?idNorma=${id}`;
    const xmlBody = await request(xmlUrl, { secret });
    await sleep(delayMs);
    const normalized = normalizeBcnXml(xmlBody);
    return { ...normalized, id: normalized.id || id, format: "xml" };
  }
}

async function writeText(slug, text) {
  await mkdir(INBOX_DIR, { recursive: true });
  const destination = path.join(INBOX_DIR, `${slug}.txt`);
  const temp = `${destination}.${process.pid}.tmp`;
  const body = `${text.trim()}\n`;
  await writeFile(temp, body, { encoding: "utf8", mode: 0o644 });
  await rename(temp, destination);
  return {
    file: `inbox/legal/${slug}.txt`,
    bytes: Buffer.byteLength(body),
    sha256: sha256(body),
  };
}

async function readIndex() {
  try {
    return JSON.parse(await readFile(INDEX_PATH, "utf8"));
  } catch (error) {
    if (error?.code === "ENOENT") return { version: 1, norms: {} };
    throw error;
  }
}

async function writeIndex(index) {
  await mkdir(path.dirname(INDEX_PATH), { recursive: true });
  const temp = `${INDEX_PATH}.${process.pid}.tmp`;
  await writeFile(temp, JSON.stringify(index, null, 2) + "\n", "utf8");
  await rename(temp, INDEX_PATH);
}

async function publish(norm, normalized, file) {
  const entry = buildManifestEntry(norm, normalized);
  if (entry.file !== file) {
    throw new Error(`Ruta de manifiesto inesperada: ${entry.file}`);
  }
  validateEntry(entry);
  if (!entry.copyright_cleared) {
    return { published: false, reason: "license_cleared=false" };
  }

  const entries = await readManifest();
  const index = entries.findIndex((item) => item?.slug === entry.slug);
  if (index >= 0) entries[index] = entry;
  else entries.push(entry);
  await writeManifest(entries);
  return { published: true };
}

async function recordRun({ status, loaded, metadata }) {
  if (!process.env.DATABASE_URL) return null;
  try {
    const db = await getDB();
    const runId = await db.rpc("ingest_log_run", {
      p_source_id: "bcn",
      p_endpoint_id: null,
      p_job_name: "bcn:fetch",
      p_status: "running",
      p_records_loaded: 0,
      p_records_skipped: 0,
      p_error_message: null,
      p_metadata: null,
    });
    await db.rpc("ingest_update_run", {
      p_run_id: runId,
      p_status: status,
      p_records_loaded: loaded,
      p_records_skipped: 0,
      p_error_message: metadata.errors?.slice(0, 5).join("; ") || null,
      p_metadata: metadata,
    });
    return runId;
  } catch (error) {
    console.warn(`[bcn] no se pudo registrar la corrida: ${error?.message || error}`);
    return null;
  }
}

async function main() {
  const { data, validation, listPath } = await loadList();
  const only = new Set(csv("--only"));
  const limit = Math.max(0, Number(option("--limit", "0")) || 0);

  let norms = data.norms.filter((norm) => (only.size ? only.has(norm.slug) : true));
  if (limit > 0) norms = norms.slice(0, limit);

  if (!has("--fetch") && !has("--publish")) {
    printDryRun(data, validation, norms, listPath);
    return;
  }

  const secret = String(process.env.BCN_SECRET || "").trim();
  if (!secret) {
    fail("falta BCN_SECRET. El listado se puede validar con --dry-run.");
  }

  const base = String(
    option("--base-url", process.env.BCN_API_BASE || DEFAULT_BASE)
  ).replace(/\/$/, "");
  const delayMs = Math.max(0, Number(option("--delay-ms", "1200")) || 0);
  const publishEnabled = has("--publish");
  const index = await readIndex();
  const errors = [];
  let fetched = 0;
  let published = 0;
  let skipped = 0;

  for (const norm of norms) {
    try {
      const normalized = await fetchNorm(norm, { base, secret, delayMs });
      const written = await writeText(norm.slug, normalized.text);
      index.norms[norm.slug] = {
        id_norma: normalized.id || norm.id_norma || null,
        title: normalized.title || norm.title,
        source_url:
          norm.source_url ||
          (normalized.id
            ? `https://www.bcn.cl/leychile/navegar?idNorma=${normalized.id}`
            : null),
        version: normalized.version || null,
        publication: normalized.publication || norm.published_at || null,
        format: normalized.format || null,
        fetched_at: new Date().toISOString(),
        sha256: written.sha256,
        bytes: written.bytes,
        license_cleared: norm.license_cleared === true,
      };
      fetched += 1;

      let publishedNow = false;
      if (publishEnabled) {
        const result = await publish(norm, normalized, written.file);
        if (result.published) {
          published += 1;
          publishedNow = true;
        } else {
          skipped += 1;
        }
      }

      log({
        slug: norm.slug,
        id_norma: index.norms[norm.slug].id_norma,
        format: normalized.format,
        bytes: written.bytes,
        published: publishedNow,
      });
    } catch (error) {
      const message = error?.message || String(error);
      errors.push(`${norm.slug}: ${message}`);
      log({ slug: norm.slug, error: message });
    }
  }

  await writeIndex(index);

  const status =
    errors.length === 0 ? "success" : fetched > 0 ? "partial" : "failed";
  await recordRun({
    status,
    loaded: fetched,
    metadata: {
      published,
      skipped,
      errors,
      only: [...only],
      base,
      mode: publishEnabled ? "fetch+publish" : "fetch",
    },
  });

  console.log(
    `[bcn] ${status}: ${fetched}/${norms.length} normas descargadas, ` +
      `${published} publicadas en el manifiesto, ${skipped} omitidas por licencia, ${errors.length} errores.`
  );
  if (errors.length > 0) {
    for (const error of errors.slice(0, 10)) console.error(`  - ${error}`);
    process.exit(fetched > 0 ? 2 : 1);
  }
}

main().catch((error) => {
  console.error("[bcn] error fatal:", error?.message || error);
  process.exit(1);
});
