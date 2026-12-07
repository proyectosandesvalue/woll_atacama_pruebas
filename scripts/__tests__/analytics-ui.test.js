import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const HTML = await readFile(path.join(ROOT, "admin.html"), "utf8");
const MAIN = await readFile(path.join(ROOT, "js", "admin", "main.js"), "utf8");
const API = await readFile(path.join(ROOT, "js", "admin", "api.js"), "utf8");
const CSS = await readFile(path.join(ROOT, "css", "admin.css"), "utf8");

const metricsView = HTML.match(
  /<section id="view-metrics"[\s\S]*?<\/section>/
)?.[0] || "";

test("Métricas existe en el menú y es solo para owner", () => {
  assert.match(
    HTML,
    /class="nav-item" type="button" data-view="metrics" data-requires="owner"/
  );
  assert.ok(metricsView, "falta la vista view-metrics");
  assert.match(metricsView, /class="metrics metrics-strip"/);
  assert.match(metricsView, /id="metricsChart"/);
  assert.match(metricsView, /id="metricsCountriesBody"/);
  assert.match(metricsView, /id="metricsCitiesBody"/);
  assert.match(metricsView, /id="metricsTopicsBody"/);
  assert.match(metricsView, /id="metricsPeak"/);
});

test("la vista usa Chart.js vendorizado y atribución DB-IP", () => {
  assert.match(HTML, /js\/lib\/chart\.js\/chart\.umd\.min\.js/);
  assert.match(metricsView, /IP Geolocation by DB-IP/);
  assert.match(metricsView, /href="https:\/\/db-ip\.com"/);
});

test("la API y la UI exponen las métricas sin filas crudas", () => {
  assert.ok(API.includes("analyticsOverview:"));
  for (const fn of [
    "loadMetrics",
    "renderMetrics",
    "renderMetricsChart",
    "renderMetricsTable",
  ]) {
    assert.match(MAIN, new RegExp(`function ${fn}\\(`), `falta ${fn}`);
  }
  assert.match(CSS, /\.metrics-chart-wrap\s*\{/);
  assert.match(CSS, /\.metrics\.metrics-strip\s*\{/);
  assert.match(CSS, /\.metrics-tables\s*\{/);
  assert.match(MAIN, /const type = compact \? "bar" : "line"/);
  assert.match(MAIN, /pointRadius: 3/);
  assert.ok(!metricsView.includes("visitor_hash"));
  assert.ok(!metricsView.includes("question\""), "no debe mostrar preguntas crudas");
});

test("Métricas exporta CSV solo con agregados", () => {
  assert.match(metricsView, /id="metricsExport"/);
  assert.match(MAIN, /function buildMetricsCsv\(/);
  assert.match(MAIN, /function exportMetricsCsv\(/);
  assert.match(MAIN, /text\/csv;charset=utf-8/);
  assert.ok(!MAIN.includes("visitor_hash"), "el CSV no debe incluir hashes");
});

test("las páginas públicas cargan la captura first-party", async () => {
  for (const page of [
    "index.html",
    "geodatos.html",
    "help.html",
    "terminos.html",
    "privacidad.html",
    "fuentes.html",
  ]) {
    const html = await readFile(path.join(ROOT, page), "utf8");
    assert.match(html, /(?:\.\/)?js\/analytics\.js/, `falta analytics.js en ${page}`);
  }
});
