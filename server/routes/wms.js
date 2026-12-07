/**
 * Ruta GET /api/wms-pixel-value.
 */

import { handleWmsPixelValue } from "../handlers/wms-pixel-value.js";

export const wmsPixelValueRoute = {
  method: "GET",
  path: "/api/wms-pixel-value",
  cors: { headers: "Content-Type" },
  handler: async (ctx) =>
    handleWmsPixelValue(ctx.query, { env: ctx.env, ip: ctx.ip }),
};
