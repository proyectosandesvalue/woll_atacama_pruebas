import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const HTML = await readFile(path.join(ROOT, "admin.html"), "utf8");
const CSS = await readFile(path.join(ROOT, "css", "admin.css"), "utf8");
const MAIN = await readFile(path.join(ROOT, "js", "admin", "main.js"), "utf8");
const API = await readFile(path.join(ROOT, "js", "admin", "api.js"), "utf8");

const usersView = HTML.match(
  /<section id="view-users"[\s\S]*?<\/section>/
)?.[0] || "";

test("Usuarios existe en el menú y es solo para owner", () => {
  assert.match(
    HTML,
    /class="nav-item" type="button" data-view="users" data-requires="owner"/
  );
  assert.ok(usersView, "falta la vista view-users");
  assert.match(usersView, /id="usersBody"/);
  assert.match(usersView, /id="userForm"/);
  assert.match(usersView, /id="userEmail"/);
  assert.match(usersView, /id="userRole"/);
  assert.match(usersView, /id="usersSearch"/);
  assert.match(usersView, /class="metrics metrics-strip metrics-strip-4"/);
  assert.match(
    usersView,
    /class="panel-head users-panel-head"[\s\S]*?id="usersSearch"/
  );
});

test("las tarjetas de usuarios van en una fila y el buscador vive en el header", () => {
  assert.match(CSS, /\.metrics\.metrics-strip\.metrics-strip-4\s*\{/);
  assert.match(CSS, /\.users-head-actions\s*\{/);
  assert.match(CSS, /\.users-search\s*\{/);
  assert.ok(!usersView.includes('style="padding: 12px 20px; border-bottom'));
});

test("cada tarjeta y la tabla de usuarios tienen ayuda contextual", () => {
  const buttons = [
    ...usersView.matchAll(
      /<button class="help-btn" type="button" data-help="([^"]+)"[\s\S]*?aria-expanded="false"[\s\S]*?aria-controls="([^"]+)"/g
    ),
  ];
  assert.equal(buttons.length, 5, "faltan ayudas en tarjetas o tabla");
  assert.equal(new Set(buttons.map((match) => match[1])).size, 5);
  for (const [, id, controls] of buttons) {
    assert.equal(id, controls);
    assert.ok(usersView.includes(`id="${id}"`), `falta el popover ${id}`);
  }
  for (const label of [
    "Qué significa Usuarios",
    "Qué significa Owners",
    "Qué significa Editores",
    "Qué significa Inactivos",
    "Ayuda sobre la tabla de usuarios",
  ]) {
    assert.ok(usersView.includes(`aria-label="${label}"`), `falta la ayuda: ${label}`);
  }
});

test("la vista de usuarios no expone campos de contraseña", () => {
  assert.ok(!/type="password"/.test(usersView));
  assert.ok(usersView.includes("No se muestra ni se define desde el panel."));
});

test("la API del panel incluye las operaciones de usuarios", () => {
  for (const method of [
    "usersList",
    "userCreate",
    "userUpdate",
    "userAccessLink",
    "userRevoke",
  ]) {
    assert.ok(API.includes(`${method}:`), `falta ${method} en api.js`);
  }
});

test("la UI carga, pinta y guarda usuarios", () => {
  for (const fn of [
    "loadUsers",
    "renderUsers",
    "prepareUserForm",
    "saveUser",
    "sendUserAccessLink",
    "revokeUserAccess",
  ]) {
    assert.match(MAIN, new RegExp(`function ${fn}\\(`), `falta ${fn}`);
  }
  assert.match(CSS, /\.users-table\s*\{/);
  assert.match(CSS, /min-width:\s*1040px/);
});
