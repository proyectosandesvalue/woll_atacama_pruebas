/**
 * Ruta de métricas del panel (Sprint 51).
 */

import { handleAdminAnalytics } from "../handlers/admin-analytics.js";

export const adminAnalyticsRoutes = [
  {
    method: "GET",
    path: "/api/admin/analytics",
    handler: (ctx) => handleAdminAnalytics(ctx, { getDB: ctx.getDB }),
  },
];
