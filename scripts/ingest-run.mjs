/**
 * scripts/ingest-run.mjs
 *
 * Ejecuta un endpoint o todos los de una fuente.
 *
 * Uso:
 *   node --env-file=.env.staging scripts/ingest-run.mjs --endpoint meteochile:getDatosRecientesRedEma
 *   node --env-file=.env.staging scripts/ingest-run.mjs --source meteochile
 *   node --env-file=.env.staging scripts/ingest-run.mjs --stats
 *   node --env-file=.env.staging scripts/ingest-run.mjs --agromet
 *
 * Códigos de salida:
 *   0  success: todo cargó sin errores ni advertencias.
 *   2  partial: cargó algo, pero hay estaciones con error o desactualizadas.
 *   1  failed: no se cargó nada o falló el proceso.
 *
 * Las líneas `INGEST_SUMMARY` e `INGEST_ISSUE` son el contrato con
 * `scripts/run-ingest-timer.sh`, que las usa para armar el correo de aviso.
 */

import fs from "fs";
import { runEndpoint, runSource } from "../server/ingest/runner.js";
import { getDB } from "../server/db/pool.js";

const args = process.argv.slice(2);

const C = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  gray: "\x1b[90m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  cyan: "\x1b[36m",
};

function cleanIssue(value, max = 300) {
  return String(value ?? "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/"/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function printIssue(level, { station, ema, endpoint, code, message }) {
  const parts = [`INGEST_ISSUE level=${level}`];
  if (station) parts.push(`station="${cleanIssue(station)}"`);
  if (ema) parts.push(`ema=${cleanIssue(ema, 40)}`);
  if (endpoint) parts.push(`endpoint=${cleanIssue(endpoint, 120)}`);
  if (code) parts.push(`code=${cleanIssue(code, 40)}`);
  parts.push(`message="${cleanIssue(message)}"`);
  console.log(parts.join(" "));
}

function printSummary(fields) {
  const parts = Object.entries(fields).map(
    ([key, value]) => `${key}=${cleanIssue(value, 80)}`
  );
  console.log(`INGEST_SUMMARY ${parts.join(" ")}`);
}

// Refresca la vista materializada variable_availability después de cada ingesta.
// No rompe el flujo si falla (por ejemplo, si la migración 033 no está aplicada).
async function refreshAvailability(db) {
  try {
    console.log(`${C.gray}Refrescando variable_availability...${C.reset}`);
    await db.rpc("refresh_variable_availability");
    console.log(`${C.green}✓${C.reset} Vista materializada actualizada.`);
  } catch (err) {
    console.warn(
      `${C.yellow}⚠${C.reset} No se pudo refrescar variable_availability: ${err.message}`
    );
  }
}

async function runAgromet() {
  const startedAt = Date.now();
  console.log(`${C.bold}=== Iniciando Scraping de Agromet ===${C.reset}`);

  const stations = JSON.parse(
    fs.readFileSync(new URL("./agromet-stations.json", import.meta.url), "utf8")
  );
  const db = await getDB();
  const { runAgrometEndpoint, summarizeAgrometResults } = await import(
    "../server/ingest/adapters/agromet.js"
  );

  let runId = null;
  try {
    runId = await db.rpc("ingest_log_run", {
      p_source_id: "agromet",
      p_endpoint_id: null,
      p_job_name: "agromet:scrape",
      p_status: "running",
      p_records_loaded: 0,
      p_records_skipped: 0,
      p_error_message: null,
      p_metadata: null,
    });
  } catch (err) {
    console.warn(
      `${C.yellow}⚠${C.reset} No se pudo registrar el inicio de la corrida: ${err.message}`
    );
  }

  const source = { id: "agromet", nombre: "Agromet" };
  const results = [];

  for (const station of stations) {
    const codigoEntidad = `AGROMET_${station.ema_id}`;
    const endpoint = {
      params: {
        ema_id: station.ema_id,
        codigo_entidad: codigoEntidad,
        nombre: station.nombre,
      },
      source_id: "agromet",
    };

    try {
      console.log(
        `\nScrapeando ${station.nombre} (EMA: ${station.ema_id}, Código: ${codigoEntidad})...`
      );
      const result = await runAgrometEndpoint(db, source, endpoint);
      const status = result.stale ? "stale" : "ok";
      results.push({ station, status, ...result });

      if (result.stale) {
        console.log(
          `  ${C.yellow}⚠${C.reset} loaded=${result.loaded} · última lectura ${result.lastReadingAt}`
        );
        for (const warning of result.warnings) {
          printIssue("warning", {
            station: station.nombre,
            ema: station.ema_id,
            code: "stale",
            message: warning,
          });
        }
      } else {
        console.log(
          `  ${C.green}✓${C.reset} loaded=${result.loaded} · ${result.lastReadingAt}`
        );
      }
    } catch (err) {
      const message = err?.message || String(err);
      results.push({
        station,
        status: "failed",
        loaded: 0,
        error: message,
        code: err?.agrometCode || "error",
      });
      console.error(
        `  ${C.red}❌ Error en ${station.nombre}: ${message}${C.reset}`
      );
      printIssue("error", {
        station: station.nombre,
        ema: station.ema_id,
        code: err?.agrometCode || "error",
        message,
      });
    }

    // Pacing: 2 segundos entre estaciones.
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }

  const summary = summarizeAgrometResults(results);
  const hourlyLoaded = results.reduce(
    (sum, item) => sum + (Number(item.hourlyLoaded) || 0),
    0
  );
  printSummary({
    source: "agromet",
    status: summary.status,
    total: summary.total,
    ok: summary.ok,
    stale: summary.stale,
    failed: summary.failed,
    loaded: summary.loaded,
    hourly_loaded: hourlyLoaded,
    duration_s: Math.round((Date.now() - startedAt) / 1000),
  });

  console.log(
    `\n${C.bold}=== Scraping finalizado: ${summary.status} · ${summary.loaded} valores · ${summary.ok} ok, ${summary.stale} desactualizadas, ${summary.failed} con error · ${hourlyLoaded} filas horarias ===${C.reset}`
  );

  if (runId) {
    const failed = results.filter((item) => item.status === "failed");
    try {
      await db.rpc("ingest_update_run", {
        p_run_id: runId,
        p_status: summary.status,
        p_records_loaded: summary.loaded,
        p_records_skipped: 0,
        p_error_message:
          failed.length > 0
            ? failed
                .slice(0, 5)
                .map((item) => `${item.station.nombre}: ${item.error}`)
                .join("; ")
            : null,
        p_metadata: {
          total: summary.total,
          ok: summary.ok,
          stale: summary.stale,
          failed: summary.failed,
          hourly_loaded: hourlyLoaded,
          stale_stations: results
            .filter((item) => item.status === "stale")
            .map((item) => item.station.nombre),
        },
      });
    } catch (err) {
      console.warn(
        `${C.yellow}⚠${C.reset} No se pudo cerrar la corrida ${runId}: ${err.message}`
      );
    }
  }

  await refreshAvailability(db);
  process.exit(summary.exitCode);
}

async function runConfigured() {
  const opts = {
    endpoint: null,
    source: null,
    stats: false,
  };

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--endpoint") opts.endpoint = args[++i];
    else if (a === "--source") opts.source = args[++i];
    else if (a === "--stats") opts.stats = true;
  }

  if (opts.stats) {
    const db = await getDB();
    const stats = await db.rpc("admin_ingest_stats");
    console.log(JSON.stringify(stats, null, 2));
    process.exit(0);
  }

  if (!opts.endpoint && !opts.source) {
    console.error("Falta --endpoint <id>, --source <id>, --stats o --agromet");
    process.exit(1);
  }

  const startedAt = Date.now();
  const summarySource = opts.source || opts.endpoint;
  const results = [];

  try {
    if (opts.endpoint) {
      console.log(`${C.bold}Ejecutando ${opts.endpoint}...${C.reset}`);
      try {
        const r = await runEndpoint(opts.endpoint);
        results.push({ endpointId: opts.endpoint, ...r });
        console.log(
          `${C.green}✓${C.reset} loaded=${r.loaded} skipped=${r.skipped} errors=${r.errors.length}`
        );
        for (const message of r.errors) {
          printIssue("error", {
            endpoint: opts.endpoint,
            code: "record",
            message,
          });
        }
      } catch (err) {
        const message = err?.message || String(err);
        results.push({
          endpointId: opts.endpoint,
          loaded: 0,
          skipped: 0,
          errors: [message],
          fatal: true,
        });
        console.error(`${C.red}✗${C.reset} ${message}${C.reset}`);
        printIssue("error", {
          endpoint: opts.endpoint,
          code: "endpoint",
          message,
        });
      }
    }

    if (opts.source) {
      console.log(
        `${C.bold}Ejecutando todos los endpoints de ${opts.source}...${C.reset}`
      );
      const sourceResults = await runSource(opts.source);
      for (const r of sourceResults) {
        const failed = r.errors.length > 0 && r.loaded === 0;
        results.push({ ...r, fatal: failed });
        const status = r.errors.length === 0 ? "✓" : "✗";
        const color = r.errors.length === 0 ? C.green : C.red;
        console.log(
          `  ${color}${status}${C.reset} ${r.endpointId}: loaded=${r.loaded} skipped=${r.skipped} errors=${r.errors.length}`
        );
        for (const message of r.errors) {
          printIssue("error", {
            endpoint: r.endpointId,
            code: failed ? "endpoint" : "record",
            message,
          });
        }
      }
    }

    const loaded = results.reduce(
      (sum, item) => sum + (Number(item.loaded) || 0),
      0
    );
    const skipped = results.reduce(
      (sum, item) => sum + (Number(item.skipped) || 0),
      0
    );
    const errors = results.reduce(
      (sum, item) => sum + (item.errors?.length || 0),
      0
    );
    const hourlyLoaded = results.reduce(
      (sum, item) => sum + (Number(item.hourlyLoaded) || 0),
      0
    );
    const status = errors === 0 ? "success" : loaded > 0 ? "partial" : "failed";

    printSummary({
      source: summarySource,
      status,
      endpoints: results.length,
      loaded,
      skipped,
      errors,
      hourly_loaded: hourlyLoaded,
      duration_s: Math.round((Date.now() - startedAt) / 1000),
    });

    const db = await getDB();
    await refreshAvailability(db);
    process.exit(status === "success" ? 0 : status === "partial" ? 2 : 1);
  } catch (err) {
    const message = err?.message || String(err);
    console.error(`${C.red}Error: ${message}${C.reset}`);
    if (process.env.ORCHESTRATOR_DEBUG) {
      console.error(err?.stack);
    }
    printIssue("error", {
      endpoint: summarySource,
      code: "fatal",
      message,
    });
    printSummary({
      source: summarySource,
      status: "failed",
      endpoints: results.length,
      loaded: 0,
      skipped: 0,
      errors: 1,
      duration_s: Math.round((Date.now() - startedAt) / 1000),
    });
    process.exit(1);
  }
}

async function main() {
  if (args.includes("--agromet")) {
    await runAgromet();
    return;
  }
  await runConfigured();
}

main().catch((err) => {
  const message = err?.message || String(err);
  console.error(`${C.red}Error fatal: ${message}${C.reset}`);
  if (process.env.ORCHESTRATOR_DEBUG) {
    console.error(err?.stack);
  }
  printSummary({
    source: args.includes("--agromet") ? "agromet" : "desconocida",
    status: "failed",
    loaded: 0,
    errors: 1,
  });
  printIssue("error", { code: "fatal", message });
  process.exit(1);
});
