/**
 * Ruta pública de pageview first-party (Sprint 51).
 */

import { handlePageview } from "../handlers/analytics-pageview.js";

export const analyticsRoutes = [
  {
    method: "POST",
    path: "/api/analytics/pageview",
    body: "json",
    bodyLimit: 2_000,
    cors: { headers: "Content-Type" },
    handler: (ctx) => handlePageview(ctx, { getDB: ctx.getDB }),
  },
];
