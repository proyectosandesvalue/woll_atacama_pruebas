import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const HTML = await readFile(path.join(ROOT, "admin.html"), "utf8");
const CSS = await readFile(path.join(ROOT, "css", "admin.css"), "utf8");

test("la navegación vive en una barra lateral con tres grupos", () => {
  assert.match(
    HTML,
    /<nav id="adminNav" class="admin-nav" aria-label="Secciones del panel">/
  );
  const groups = [
    ...HTML.matchAll(/class="nav-group" role="group" aria-labelledby="([^"]+)"/g),
  ].map((match) => match[1]);
  assert.deepEqual(groups, [
    "navGroupOperacion",
    "navGroupConocimiento",
    "navGroupSistema",
  ]);
  for (const id of groups) {
    assert.ok(HTML.includes(`id="${id}"`), `falta el título del grupo ${id}`);
  }
});

test("las once secciones conservan su data-view y el badge de demanda", () => {
  const views = [
    ...HTML.matchAll(/class="nav-item[^"]*" type="button" data-view="([^"]+)"/g),
  ].map((match) => match[1]);
  assert.deepEqual(views.sort(), [
    "apis",
    "audit",
    "chat",
    "config",
    "demand",
    "layer-meta",
    "layers",
    "metrics",
    "rag",
    "taxonomy",
    "users",
  ]);
  assert.match(HTML, /id="demandBadge" class="nav-badge"/);
});

test("el botón de menú controla el drawer y declara su estado", () => {
  assert.match(
    HTML,
    /id="navToggle"[\s\S]*?aria-expanded="false"[\s\S]*?aria-controls="adminNav"/
  );
  assert.match(HTML, /id="adminNavBackdrop" class="nav-backdrop" hidden/);
});

test("el CSS mantiene el drawer y elimina el scroll horizontal del header", () => {
  assert.ok(!CSS.includes(".admin-tabs"), "el header no debe volver a las tabs con scroll");
  assert.match(CSS, /@media \(max-width: 1024px\)/);
  assert.match(CSS, /\.admin-shell\.nav-open \.admin-nav/);
  assert.match(CSS, /\.nav-item\.is-active::before/);
});

test("la taxonomía se apila en una columna y usa tablas legibles", () => {
  assert.match(HTML, /<section class="tax-list" aria-labelledby="taxDimensionsTitle">/);
  assert.match(HTML, /<section id="taxDimensionDetail" class="tax-detail" hidden/);
  assert.ok(
    !/\.tax-layout\s*\{[^}]*grid-template-columns:\s*minmax\(340px/.test(CSS),
    "la taxonomía no debe volver al layout de dos columnas"
  );
  assert.match(CSS, /\.tax-table \.tax-num\s*\{[^}]*text-align:\s*center/);
  assert.match(CSS, /\.tax-actions \[data-tax-delete\]:hover/);
  assert.ok(!HTML.includes("tax-guide"), "el banner fijo debe ser una ayuda contextual");
  for (const id of [
    "dimensions",
    "assign",
    "groups",
    "subgroups",
    "group-layers",
    "master",
  ]) {
    assert.match(HTML, new RegExp(`data-help="help-tax-${id}"`));
    assert.match(HTML, new RegExp(`id="help-tax-${id}"`));
  }
});
