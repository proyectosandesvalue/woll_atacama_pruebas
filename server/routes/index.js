/**
 * Tabla de rutas del servidor Node.
 *
 * El orden no importa: el router busca por path + método exactos.
 */

import { adminRoutes } from "./admin.js";
import { adminApiRoutes } from "./admin-apis.js";
import { adminChatConfigRoutes } from "./admin-chat-config.js";
import { adminLayerRoutes } from "./admin-layers.js";
import { adminRagRoutes } from "./admin-rag.js";
import { adminTaxonomyRoutes } from "./admin-taxonomy.js";
import { adminUnansweredRoutes } from "./admin-unanswered.js";
import { adminUserRoutes } from "./admin-users.js";
import { adminAnalyticsRoutes } from "./admin-analytics.js";
import { analyticsRoutes } from "./analytics.js";
import { arclimRoute } from "./arclim.js";
import { chatRoute, feedbackRoute } from "./chat.js";
import { chatInfoRoute } from "./chat-info.js";
import { configRoutes } from "./config.js";
import { healthRoute, readyRoute } from "./health.js";
import { layerRoutes } from "./layers.js";
import { proxyRoute } from "./proxy.js";
import { rasterRoutes } from "./raster.js";
import { stationRoutes } from "./stations.js";
import { taxonomyRoutes } from "./taxonomy.js";
import { wmsPixelValueRoute } from "./wms.js";

export const routes = [
  chatRoute,
  feedbackRoute,
  chatInfoRoute,
  ...configRoutes,
  ...adminRoutes,
  ...adminRagRoutes,
  ...adminApiRoutes,
  ...adminTaxonomyRoutes,
  ...adminLayerRoutes,
  ...adminChatConfigRoutes,
  ...adminUnansweredRoutes,
  ...adminUserRoutes,
  ...adminAnalyticsRoutes,
  ...analyticsRoutes,
  proxyRoute,
  arclimRoute,
  ...layerRoutes,
  ...rasterRoutes,
  ...taxonomyRoutes,
  ...stationRoutes,
  wmsPixelValueRoute,
  healthRoute,
  readyRoute,
];
