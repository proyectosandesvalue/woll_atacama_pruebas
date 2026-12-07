/**
 * Gestión de usuarios del panel (Sprint 26-M.5).
 *
 * Owner-only. El gate de `server/admin/roles.js` ya clasifica
 * `/api/admin/users` como owner; este módulo asume esa verificación y valida
 * sesión + CSRF en cada mutación.
 *
 * No se devuelven hashes ni contraseñas. El alta entrega un enlace de un solo
 * uso para que el usuario defina su contraseña.
 */
import { randomBytes } from "node:crypto";

import { getDB as defaultGetDB } from "../db/pool.js";
import {
  hashIp,
  hashPassword,
  recordAudit,
} from "../admin/auth.js";
import { revokeUserDevices } from "../admin/devices.js";
import { createResetToken } from "../admin/password-reset.js";
import { sendEmail } from "../notifications/index.js";
import { adminBaseUrl } from "./admin-password.js";
import {
  isPostgres,
  json,
  requireCsrf,
  requireSession,
} from "./admin.js";

const USERNAME_RE = /^[A-Za-z0-9._@-]{3,80}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ROLES = new Set(["owner", "editor"]);
const MAX_EMAIL = 160;
const ACCESS_LINKS_PER_HOUR = 3;

function text(value, max = 200) {
  return String(value ?? "").trim().slice(0, max);
}

function rowsOf(result) {
  return Array.isArray(result) ? result : result?.rows || [];
}

async function dbOrError(getDB) {
  let db;
  try {
    db = await getDB();
  } catch {
    return { error: json(503, { error: "PostgreSQL no disponible." }) };
  }
  if (!isPostgres(db)) {
    return {
      error: json(503, { error: "La gestión de usuarios requiere PostgreSQL." }),
    };
  }
  return { db };
}

function publicUser(row) {
  return {
    username: row.username,
    email: row.email || null,
    role: row.role === "owner" ? "owner" : "editor",
    activo: row.activo === true || row.activo === "true",
    two_factor: row.two_factor || "email",
    last_login_at: row.last_login_at || null,
    created_at: row.created_at || null,
    updated_at: row.updated_at || null,
    devices: Number(row.devices || 0),
    access_pending:
      row.access_pending === true || row.access_pending === "true",
  };
}

async function audit(db, ctx, session, action, target, result, detail = {}) {
  await recordAudit(db, {
    actor: session?.sub || null,
    action,
    target,
    result,
    ip: ctx.ip,
    detail,
  });
}

/**
 * GET /api/admin/users
 */
export async function handleAdminUsersList(ctx, { getDB = defaultGetDB } = {}) {
  const auth = requireSession(ctx);
  if (auth.error) return auth.error;

  const { db, error } = await dbOrError(getDB);
  if (error) return error;

  try {
    const result = await db.query(
      `SELECT u.username, u.email, u.role, u.activo, u.two_factor,
              u.last_login_at, u.created_at, u.updated_at,
              COALESCE(d.total, 0)::int AS devices,
              EXISTS (
                SELECT 1 FROM admin.password_resets r
                 WHERE r.username = u.username
                   AND r.used_at IS NULL
                   AND r.expires_at > now()
              ) AS access_pending
         FROM admin.admin_users u
         LEFT JOIN (
           SELECT username, COUNT(*)::int AS total
             FROM admin.trusted_devices
            WHERE revoked_at IS NULL AND expires_at > now()
            GROUP BY username
         ) d ON d.username = u.username
        ORDER BY u.activo DESC, u.role DESC, u.username`
    );
    return json(200, { items: rowsOf(result).map(publicUser) });
  } catch (err) {
    console.error("[admin:users] error listando:", err?.message || err);
    return json(503, { error: "No se pudieron leer los usuarios." });
  }
}

/**
 * POST /api/admin/users
 */
export async function handleAdminUserCreate(
  ctx,
  { getDB = defaultGetDB, sendEmailImpl = sendEmail } = {}
) {
  const auth = requireSession(ctx);
  if (auth.error) return auth.error;
  if (!requireCsrf(ctx, auth.session)) {
    return json(403, { error: "Token CSRF inválido." });
  }

  const username = text(ctx.body?.username, 80);
  const email = text(ctx.body?.email, MAX_EMAIL).toLowerCase();
  const role = text(ctx.body?.role, 20) || "editor";

  if (!USERNAME_RE.test(username)) {
    return json(400, {
      error: "El usuario debe tener 3-80 caracteres: letras, números, punto, guion, guion bajo o @.",
    });
  }
  if (!EMAIL_RE.test(email)) {
    return json(400, { error: "El correo no es válido." });
  }
  if (!ROLES.has(role)) {
    return json(400, { error: "El rol debe ser owner o editor." });
  }

  const { db, error } = await dbOrError(getDB);
  if (error) return error;

  const client = await db.pool.connect();
  let reset;
  try {
    await client.query("BEGIN");
    const existing = await client.query(
      "SELECT username FROM admin.admin_users WHERE username = $1",
      [username]
    );
    if (existing.rows.length > 0) {
      await client.query("ROLLBACK");
      return json(409, { error: "Ya existe un usuario con ese nombre." });
    }

    const randomPassword = randomBytes(32).toString("base64url");
    await client.query(
      `INSERT INTO admin.admin_users
         (username, password_hash, activo, role, email, updated_by)
       VALUES ($1, $2, true, $3, $4, $5)`,
      [username, hashPassword(randomPassword), role, email, auth.session.sub]
    );

    reset = await createResetToken({
      db: { query: (sql, params) => client.query(sql, params) },
      username,
      secret: ctx.env?.ADMIN_SESSION_SECRET,
      ipHash: hashIp(ctx.ip || ""),
    });
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("[admin:users] error creando:", err?.message || err);
    return json(503, { error: "No se pudo crear el usuario." });
  } finally {
    client.release();
  }

  const link = `${adminBaseUrl(ctx.env)}/admin.html?reset=${encodeURIComponent(reset.value)}`;
  let inviteSent = false;
  try {
    await sendEmailImpl({
      to: email,
      template: "account-invite",
      data: { link, minutes: 30 },
      env: ctx.env,
    });
    inviteSent = true;
  } catch (err) {
    console.error(
      "[admin:users] no se pudo enviar la invitación:",
      err?.message || err
    );
  }

  await audit(db, ctx, auth.session, "admin.user.create", username, "ok", {
    role,
    invite_sent: inviteSent,
  });

  return json(201, {
    item: publicUser({
      username,
      email,
      role,
      activo: true,
      two_factor: "email",
    }),
    invite: {
      sent: inviteSent,
      ...(inviteSent
        ? {}
        : { warning: "La cuenta se creó, pero el correo no se pudo enviar." }),
    },
  });
}

/**
 * PUT /api/admin/users
 */
export async function handleAdminUserUpdate(ctx, { getDB = defaultGetDB } = {}) {
  const auth = requireSession(ctx);
  if (auth.error) return auth.error;
  if (!requireCsrf(ctx, auth.session)) {
    return json(403, { error: "Token CSRF inválido." });
  }

  const username = text(ctx.body?.username, 80);
  if (!username) return json(400, { error: "Falta el usuario." });

  const hasEmail = ctx.body?.email !== undefined;
  const hasRole = ctx.body?.role !== undefined;
  const hasActive = ctx.body?.activo !== undefined;
  if (!hasEmail && !hasRole && !hasActive) {
    return json(400, { error: "No hay cambios para guardar." });
  }

  const nextEmail = hasEmail
    ? text(ctx.body.email, MAX_EMAIL).toLowerCase()
    : undefined;
  const nextRole = hasRole ? text(ctx.body.role, 20) : undefined;
  const nextActive = hasActive ? ctx.body.activo : undefined;

  if (hasEmail && !EMAIL_RE.test(nextEmail)) {
    return json(400, { error: "El correo no es válido." });
  }
  if (hasRole && !ROLES.has(nextRole)) {
    return json(400, { error: "El rol debe ser owner o editor." });
  }
  if (hasActive && typeof nextActive !== "boolean") {
    return json(400, { error: "El estado debe ser verdadero o falso." });
  }

  const { db, error } = await dbOrError(getDB);
  if (error) return error;

  const client = await db.pool.connect();
  let updated;
  let invalidated = false;
  try {
    await client.query("BEGIN");
    const currentResult = await client.query(
      `SELECT username, email, role, activo, session_version
         FROM admin.admin_users
        WHERE username = $1
        FOR UPDATE`,
      [username]
    );
    const current = currentResult.rows[0];
    if (!current) {
      await client.query("ROLLBACK");
      return json(404, { error: "Usuario no encontrado." });
    }

    const email = hasEmail ? nextEmail : current.email;
    const role = hasRole ? nextRole : current.role;
    const active = hasActive
      ? nextActive
      : current.activo === true || current.activo === "true";
    const wasActive = current.activo === true || current.activo === "true";
    const self = username === auth.session.sub;

    if (self && (role !== current.role || !active)) {
      await client.query("ROLLBACK");
      return json(409, {
        error: "No puedes cambiar tu propio rol ni desactivar tu cuenta.",
      });
    }

    if (current.role === "owner" && wasActive && (role !== "owner" || !active)) {
      const owners = await client.query(
        `SELECT COUNT(*)::int AS total
           FROM admin.admin_users
          WHERE role = 'owner' AND activo = true AND username <> $1`,
        [username]
      );
      if (Number(owners.rows[0]?.total || 0) === 0) {
        await client.query("ROLLBACK");
        return json(409, {
          error: "Debe quedar al menos un owner activo.",
        });
      }
    }

    const changed =
      email !== current.email ||
      role !== current.role ||
      active !== wasActive;

    if (!changed) {
      await client.query("COMMIT");
      return json(200, {
        item: publicUser({ ...current, email, role, activo: active }),
        sessionInvalidated: false,
      });
    }

    const nextVersion = Number(current.session_version || 1) + 1;
    await client.query(
      `UPDATE admin.admin_users
          SET email = $2,
              role = $3,
              activo = $4,
              session_version = $5,
              updated_by = $6
        WHERE username = $1`,
      [username, email, role, active, nextVersion, auth.session.sub]
    );
    await revokeUserDevices(
      { query: (sql, params) => client.query(sql, params) },
      username
    );
    await client.query("COMMIT");

    updated = publicUser({
      ...current,
      email,
      role,
      activo: active,
      session_version: nextVersion,
    });
    invalidated = self;
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("[admin:users] error actualizando:", err?.message || err);
    return json(503, { error: "No se pudo actualizar el usuario." });
  } finally {
    client.release();
  }

  await audit(db, ctx, auth.session, "admin.user.update", username, "ok", {
    role: updated.role,
    activo: updated.activo,
    fields: [
      ...(hasEmail ? ["email"] : []),
      ...(hasRole ? ["role"] : []),
      ...(hasActive ? ["activo"] : []),
    ],
  });

  return json(200, { item: updated, sessionInvalidated: invalidated });
}

/**
 * POST /api/admin/users/access-link
 */
export async function handleAdminUserAccessLink(
  ctx,
  { getDB = defaultGetDB, sendEmailImpl = sendEmail } = {}
) {
  const auth = requireSession(ctx);
  if (auth.error) return auth.error;
  if (!requireCsrf(ctx, auth.session)) {
    return json(403, { error: "Token CSRF inválido." });
  }

  const username = text(ctx.body?.username, 80);
  if (!username) return json(400, { error: "Falta el usuario." });

  const { db, error } = await dbOrError(getDB);
  if (error) return error;

  let user;
  try {
    const result = await db.query(
      `SELECT username, email, activo, last_login_at
         FROM admin.admin_users WHERE username = $1`,
      [username]
    );
    user = rowsOf(result)[0];
  } catch (err) {
    console.error("[admin:users] error leyendo usuario:", err?.message || err);
    return json(503, { error: "No se pudo leer el usuario." });
  }

  if (!user) return json(404, { error: "Usuario no encontrado." });
  const active = user.activo === true || user.activo === "true";
  if (!active) {
    return json(409, { error: "Reactiva la cuenta antes de enviar el enlace." });
  }
  if (!EMAIL_RE.test(String(user.email || ""))) {
    return json(409, { error: "La cuenta no tiene un correo válido." });
  }

  try {
    const countResult = await db.query(
      `SELECT COUNT(*)::int AS total
         FROM admin.password_resets
        WHERE username = $1 AND created_at > now() - interval '1 hour'`,
      [username]
    );
    if (Number(rowsOf(countResult)[0]?.total || 0) >= ACCESS_LINKS_PER_HOUR) {
      return json(
        429,
        { error: "Demasiados enlaces en la última hora. Espera un momento." },
        { "Retry-After": "3600" }
      );
    }
  } catch (err) {
    console.error("[admin:users] error contando enlaces:", err?.message || err);
    return json(503, { error: "No se pudo validar el límite de enlaces." });
  }

  let reset;
  try {
    reset = await createResetToken({
      db,
      username,
      secret: ctx.env?.ADMIN_SESSION_SECRET,
      ipHash: hashIp(ctx.ip || ""),
    });
  } catch (err) {
    console.error("[admin:users] error creando token:", err?.message || err);
    return json(503, { error: "No se pudo crear el enlace de acceso." });
  }

  const kind = user.last_login_at ? "password-reset" : "account-invite";
  const link = `${adminBaseUrl(ctx.env)}/admin.html?reset=${encodeURIComponent(reset.value)}`;
  try {
    await sendEmailImpl({
      to: user.email,
      template: kind,
      data: { link, minutes: 30 },
      env: ctx.env,
    });
  } catch (err) {
    console.error("[admin:users] error enviando enlace:", err?.message || err);
    await audit(db, ctx, auth.session, "admin.user.access_link", username, "fail", {
      kind,
      reason: "email",
    });
    return json(503, {
      error: "No se pudo enviar el correo. Reintenta en unos minutos.",
    });
  }

  await audit(db, ctx, auth.session, "admin.user.access_link", username, "ok", {
    kind,
  });
  return json(202, { ok: true });
}

/**
 * POST /api/admin/users/revoke
 */
export async function handleAdminUserRevoke(
  ctx,
  { getDB = defaultGetDB } = {}
) {
  const auth = requireSession(ctx);
  if (auth.error) return auth.error;
  if (!requireCsrf(ctx, auth.session)) {
    return json(403, { error: "Token CSRF inválido." });
  }

  const username = text(ctx.body?.username, 80);
  if (!username) return json(400, { error: "Falta el usuario." });

  const { db, error } = await dbOrError(getDB);
  if (error) return error;

  const client = await db.pool.connect();
  try {
    await client.query("BEGIN");
    const exists = await client.query(
      "SELECT username FROM admin.admin_users WHERE username = $1 FOR UPDATE",
      [username]
    );
    if (exists.rows.length === 0) {
      await client.query("ROLLBACK");
      return json(404, { error: "Usuario no encontrado." });
    }
    await revokeUserDevices(
      { query: (sql, params) => client.query(sql, params) },
      username
    );
    await client.query(
      `UPDATE admin.admin_users
          SET session_version = session_version + 1,
              updated_by = $2
        WHERE username = $1`,
      [username, auth.session.sub]
    );
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("[admin:users] error revocando:", err?.message || err);
    return json(503, { error: "No se pudieron revocar los accesos." });
  } finally {
    client.release();
  }

  await audit(db, ctx, auth.session, "admin.user.revoke", username, "ok", {
    devices_revoked: true,
  });

  return json(200, {
    ok: true,
    self: username === auth.session.sub,
  });
}
