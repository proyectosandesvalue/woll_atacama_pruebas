import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const HTML = await readFile(path.join(ROOT, "admin.html"), "utf8");
const CSS = await readFile(path.join(ROOT, "css", "admin.css"), "utf8");

function section(id) {
  return HTML.match(new RegExp(`<section id="${id}"[\\s\\S]*?<\\/section>`))?.[0] || "";
}

const views = {
  config: section("view-config"),
  layers: section("view-layers"),
  rag: section("view-rag"),
  apis: section("view-apis"),
  chat: section("view-chat"),
};

test("las vistas operativas usan tarjetas compactas en una fila", () => {
  for (const [name, html] of Object.entries(views)) {
    assert.ok(html, `falta la vista ${name}`);
    if (name === "chat") continue;
    assert.match(html, /class="metrics metrics-strip metrics-strip-4"/, `faltan tarjetas compactas en ${name}`);
    assert.ok(!html.includes("metric-wide"), `quedó una tarjeta ancha en ${name}`);
  }
  assert.match(CSS, /\.metrics\.metrics-strip\.metrics-strip-4\s*\{/);
});

test("Configuración y Capas tienen el buscador en el header del panel", () => {
  assert.match(views.config, /class="panel-head config-panel-head"[\s\S]*?id="configLayerSearch"/);
  assert.match(views.layers, /class="panel-head layers-panel-head"[\s\S]*?id="layerSearch"/);
  assert.ok(!views.layers.includes('class="field-inline" style="padding: 12px 20px'));
  assert.equal((HTML.match(/id="layerSearch"/g) || []).length, 1);
  assert.equal((HTML.match(/id="configLayerSearch"/g) || []).length, 1);
});

test("RAG lleva la acción principal al header y Chat explica el feedback", () => {
  assert.ok(!views.rag.includes('class="view-toolbar"'), "RAG conserva la barra suelta");
  assert.match(views.rag, /class="panel-head-actions"[\s\S]*?id="ragAddToggle"/);
  assert.match(views.chat, /data-help="help-chat-feedback"/);
});

test("cada vista tiene ayuda contextual y cada botón apunta a su popover", () => {
  for (const [name, html] of Object.entries(views)) {
    const helps = [...html.matchAll(/data-help="([^"]+)"/g)].map((match) => match[1]);
    assert.ok(helps.length >= 4, `faltan ayudas en ${name}`);
    assert.equal(new Set(helps).size, helps.length, `hay ayudas duplicadas en ${name}`);
    for (const id of helps) {
      assert.ok(html.includes(`id="${id}"`), `falta el popover ${id} en ${name}`);
    }
  }
});
