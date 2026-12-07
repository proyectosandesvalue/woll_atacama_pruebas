import { test } from "node:test";
import assert from "node:assert/strict";

import { createSession } from "../../admin/auth.js";
import {
  handleAdminUserAccessLink,
  handleAdminUserCreate,
  handleAdminUserRevoke,
  handleAdminUsersList,
  handleAdminUserUpdate,
} from "../admin-users.js";

const ENV = { ADMIN_SESSION_SECRET: "s".repeat(48), DOMAIN: "example.test" };

function ctx(overrides = {}) {
  const session = createSession({
    user: "admin",
    secret: ENV.ADMIN_SESSION_SECRET,
    ver: 1,
  });
  return {
    env: ENV,
    ip: "127.0.0.1",
    body: {},
    req: {
      headers: {
        cookie: `woll_admin=${encodeURIComponent(session.token)}`,
        "x-csrf-token": session.csrf,
      },
    },
    ...overrides,
  };
}

function fakeDb({
  list = [],
  user = null,
  duplicate = false,
  resetCount = 0,
  owners = 0,
} = {}) {
  const calls = [];
  const client = {
    query: async (sql, params) => {
      calls.push({ scope: "client", sql, params });
      if (sql === "BEGIN" || sql === "COMMIT" || sql === "ROLLBACK") {
        return { rows: [] };
      }
      if (sql.includes("SELECT username FROM admin.admin_users WHERE username = $1 FOR UPDATE")) {
        return { rows: user ? [{ username: user.username }] : [] };
      }
      if (sql.includes("SELECT username FROM admin.admin_users")) {
        return { rows: duplicate ? [{ username: params[0] }] : [] };
      }
      if (sql.includes("SELECT username, email, role, activo, session_version")) {
        return { rows: user ? [user] : [] };
      }
      if (sql.includes("COUNT(*)") && sql.includes("role = 'owner'")) {
        return { rows: [{ total: owners }] };
      }
      return { rows: [] };
    },
    release() {},
  };
  const query = async (sql, params) => {
    calls.push({ scope: "db", sql, params });
    if (sql.includes("FROM admin.admin_users u")) return { rows: list };
    if (sql.includes("SELECT username, email, activo, last_login_at")) {
      return { rows: user ? [user] : [] };
    }
    if (sql.includes("COUNT(*)") && sql.includes("password_resets")) {
      return { rows: [{ total: resetCount }] };
    }
    return { rows: [] };
  };
  return {
    calls,
    query,
    pool: { query, connect: async () => client },
  };
}

const getDBFrom = (db) => async () => db;

test("lista usuarios sin password_hash y con dispositivos", async () => {
  const db = fakeDb({
    list: [
      {
        username: "admin",
        email: "admin@example.cl",
        role: "owner",
        activo: true,
        two_factor: "email",
        last_login_at: "2026-12-06T12:00:00Z",
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-12-06T12:00:00Z",
        password_hash: "no-debe-salir",
        devices: 2,
        access_pending: true,
      },
    ],
  });
  const result = await handleAdminUsersList(ctx(), { getDB: getDBFrom(db) });
  assert.equal(result.status, 200);
  assert.equal(result.body.items.length, 1);
  assert.equal(result.body.items[0].username, "admin");
  assert.equal(result.body.items[0].devices, 2);
  assert.equal(result.body.items[0].access_pending, true);
  assert.equal(result.body.items[0].password_hash, undefined);
});

test("crear exige CSRF, correo válido y usuario único", async () => {
  const noCsrf = ctx({ body: { username: "editor1", email: "editor1@example.cl" } });
  noCsrf.req.headers = { cookie: noCsrf.req.headers.cookie };
  let result = await handleAdminUserCreate(noCsrf, { getDB: getDBFrom(fakeDb()) });
  assert.equal(result.status, 403);

  result = await handleAdminUserCreate(
    ctx({ body: { username: "editor1", email: "sin-arroba" } }),
    { getDB: getDBFrom(fakeDb()) }
  );
  assert.equal(result.status, 400);

  result = await handleAdminUserCreate(
    ctx({ body: { username: "editor1", email: "editor1@example.cl" } }),
    { getDB: getDBFrom(fakeDb({ duplicate: true })) }
  );
  assert.equal(result.status, 409);
});

test("crear usuario envía invitación y no devuelve la contraseña", async () => {
  const db = fakeDb();
  const sent = [];
  const result = await handleAdminUserCreate(
    ctx({ body: { username: "editor1", email: "editor1@example.cl", role: "editor" } }),
    {
      getDB: getDBFrom(db),
      sendEmailImpl: async (message) => sent.push(message),
    }
  );
  assert.equal(result.status, 201);
  assert.equal(result.body.invite.sent, true);
  assert.equal(result.body.item.username, "editor1");
  assert.equal(result.body.item.password_hash, undefined);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].template, "account-invite");
  assert.ok(db.calls.some((call) => call.sql.includes("INSERT INTO admin.admin_users")));
  assert.ok(result.body.item.email === "editor1@example.cl");
});

test("si el correo falla, la cuenta queda creada con aviso", async () => {
  const result = await handleAdminUserCreate(
    ctx({ body: { username: "editor2", email: "editor2@example.cl" } }),
    {
      getDB: getDBFrom(fakeDb()),
      sendEmailImpl: async () => {
        throw new Error("SMTP caído");
      },
    }
  );
  assert.equal(result.status, 201);
  assert.equal(result.body.invite.sent, false);
  assert.match(result.body.invite.warning, /correo/);
});

test("no permite cambiar el rol ni desactivar la propia cuenta", async () => {
  const db = fakeDb({
    user: {
      username: "admin",
      email: "admin@example.cl",
      role: "owner",
      activo: true,
      session_version: 1,
    },
  });
  const result = await handleAdminUserUpdate(
    ctx({ body: { username: "admin", role: "editor" } }),
    { getDB: getDBFrom(db) }
  );
  assert.equal(result.status, 409);
});

test("no permite dejar sin owners activos", async () => {
  const db = fakeDb({
    user: {
      username: "otro",
      email: "otro@example.cl",
      role: "owner",
      activo: true,
      session_version: 1,
    },
    owners: 0,
  });
  const result = await handleAdminUserUpdate(
    ctx({ body: { username: "otro", role: "editor" } }),
    { getDB: getDBFrom(db) }
  );
  assert.equal(result.status, 409);
  assert.match(result.body.error, /owner/);
});

test("actualizar rol, correo o estado incrementa la versión y revoca dispositivos", async () => {
  const db = fakeDb({
    user: {
      username: "editor1",
      email: "editor1@example.cl",
      role: "editor",
      activo: true,
      session_version: 3,
    },
  });
  const result = await handleAdminUserUpdate(
    ctx({
      body: {
        username: "editor1",
        email: "nuevo@example.cl",
        role: "owner",
        activo: true,
      },
    }),
    { getDB: getDBFrom(db) }
  );
  assert.equal(result.status, 200);
  assert.equal(result.body.item.role, "owner");
  assert.equal(result.body.item.email, "nuevo@example.cl");
  assert.ok(
    db.calls.some((call) => call.sql.includes("session_version = $5")),
    "debe actualizar session_version"
  );
  assert.ok(
    db.calls.some((call) => call.sql.includes("update admin.trusted_devices")),
    "debe revocar dispositivos"
  );
});

test("enlace de acceso respeta el límite de tres por hora", async () => {
  const db = fakeDb({
    user: {
      username: "editor1",
      email: "editor1@example.cl",
      activo: true,
      last_login_at: null,
    },
    resetCount: 3,
  });
  const result = await handleAdminUserAccessLink(
    ctx({ body: { username: "editor1" } }),
    { getDB: getDBFrom(db) }
  );
  assert.equal(result.status, 429);
});

test("enlace de acceso usa la plantilla de invitación para un usuario nuevo", async () => {
  const db = fakeDb({
    user: {
      username: "editor1",
      email: "editor1@example.cl",
      activo: true,
      last_login_at: null,
    },
  });
  const sent = [];
  const result = await handleAdminUserAccessLink(
    ctx({ body: { username: "editor1" } }),
    {
      getDB: getDBFrom(db),
      sendEmailImpl: async (message) => sent.push(message),
    }
  );
  assert.equal(result.status, 202);
  assert.equal(sent[0].template, "account-invite");
});

test("revocar accesos actualiza dispositivos y versión de sesión", async () => {
  const db = fakeDb({
    user: {
      username: "editor1",
      email: "editor1@example.cl",
      role: "editor",
      activo: true,
      session_version: 2,
    },
  });
  const result = await handleAdminUserRevoke(
    ctx({ body: { username: "editor1" } }),
    { getDB: getDBFrom(db) }
  );
  assert.equal(result.status, 200);
  assert.equal(result.body.self, false);
  assert.ok(
    db.calls.some((call) => call.sql.includes("update admin.trusted_devices"))
  );
  assert.ok(
    db.calls.some((call) => call.sql.includes("session_version = session_version + 1"))
  );
});
