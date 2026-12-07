/**
 * Utilidades de AOI para Copernicus Statistical API.
 */

/**
 * Convierte un bbox [west,south,east,north] en polígono GeoJSON.
 * @param {number[]} bbox
 */
export function bboxPolygon(bbox) {
  const [west, south, east, north] = bbox.map(Number);
  return {
    type: "Polygon",
    coordinates: [
      [
        [west, south],
        [east, south],
        [east, north],
        [west, north],
        [west, south],
      ],
    ],
  };
}

/**
 * Crea un cuadrado aproximado alrededor de un punto.
 * @param {number} lat
 * @param {number} lon
 * @param {number} meters
 */
export function pointBufferPolygon(lat, lon, meters) {
  const dLat = meters / 111320;
  const dLon = meters / (111320 * Math.max(0.01, Math.cos((lat * Math.PI) / 180)));
  return {
    geometry: bboxPolygon([lon - dLon, lat - dLat, lon + dLon, lat + dLat]),
    bbox: [lon - dLon, lat - dLat, lon + dLon, lat + dLat],
  };
}

export function isPolygonGeometry(geometry) {
  return (
    geometry &&
    typeof geometry === "object" &&
    (geometry.type === "Polygon" || geometry.type === "MultiPolygon") &&
    Array.isArray(geometry.coordinates)
  );
}
