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
