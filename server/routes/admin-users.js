/**
 * Rutas de gestión de usuarios del panel (Sprint 26-M.5).
 */

import {
  handleAdminUserAccessLink,
  handleAdminUserCreate,
  handleAdminUserRevoke,
  handleAdminUsersList,
  handleAdminUserUpdate,
} from "../handlers/admin-users.js";

const jsonBody = { body: "json", bodyLimit: 10_000 };

export const adminUserRoutes = [
  {
    method: "GET",
    path: "/api/admin/users",
    handler: (ctx) => handleAdminUsersList(ctx, { getDB: ctx.getDB }),
  },
  {
    method: "POST",
    path: "/api/admin/users",
    ...jsonBody,
    handler: (ctx) => handleAdminUserCreate(ctx, { getDB: ctx.getDB }),
  },
  {
    method: "PUT",
    path: "/api/admin/users",
    ...jsonBody,
    handler: (ctx) => handleAdminUserUpdate(ctx, { getDB: ctx.getDB }),
  },
  {
    method: "POST",
    path: "/api/admin/users/access-link",
    ...jsonBody,
    handler: (ctx) => handleAdminUserAccessLink(ctx, { getDB: ctx.getDB }),
  },
  {
    method: "POST",
    path: "/api/admin/users/revoke",
    ...jsonBody,
    handler: (ctx) => handleAdminUserRevoke(ctx, { getDB: ctx.getDB }),
  },
];
