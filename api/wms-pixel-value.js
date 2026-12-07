import { handleWmsPixelValue } from "../server/handlers/wms-pixel-value.js";
import { respondWithHandler } from "../server/http/vercel-adapter.js";

export default function handler(req, res) {
  return respondWithHandler(req, res, handleWmsPixelValue);
}
