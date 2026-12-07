import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";

import {
  _resetPixelCache,
  getCachedPixel,
  getPixelCacheSize,
  pixelCacheKey,
  setCachedPixel,
} from "../pixel-cache.js";

beforeEach(() => {
  _resetPixelCache();
});

test("pixelCacheKey normaliza coordenadas, fecha y buffer", () => {
  const a = pixelCacheKey({
    layerId: "copernicus_ndvi",
    lat: -27.3600001,
    lon: -70.3300001,
    date: "2025-01-15",
    bufferM: 10,
  });
  const b = pixelCacheKey({
    layerId: "copernicus_ndvi",
    lat: -27.3600004,
    lon: -70.3300004,
    date: "2025-01-15",
    bufferM: 10,
  });
  assert.equal(a, b);
  assert.match(a, /copernicus_ndvi\|-27\.36000\|-70\.33000\|2025-01-15\|10/);

  const latest = pixelCacheKey({
    layerId: "copernicus_ndvi",
    lat: -27.36,
    lon: -70.33,
  });
  assert.match(latest, /latest/);
});

test("la caché devuelve el valor y respeta el TTL", () => {
  const key = "k";
  setCachedPixel(key, { value: 0.5 }, { now: 1000, ttlMs: 100 });
  assert.deepEqual(getCachedPixel(key, { now: 1050 }), { value: 0.5 });
  assert.equal(getCachedPixel(key, { now: 1100 }), null);
  assert.equal(getPixelCacheSize(), 0);
});

test("la caché evictiona la entrada más antigua", () => {
  setCachedPixel("a", { value: 1 }, { now: 1000, maxEntries: 2 });
  setCachedPixel("b", { value: 2 }, { now: 1000, maxEntries: 2 });
  setCachedPixel("c", { value: 3 }, { now: 1000, maxEntries: 2 });

  assert.equal(getPixelCacheSize(), 2);
  assert.equal(getCachedPixel("a", { now: 1000 }), null);
  assert.deepEqual(getCachedPixel("b", { now: 1000 }), { value: 2 });
  assert.deepEqual(getCachedPixel("c", { now: 1000 }), { value: 3 });
});

test("getCachedPixel renueva el orden LRU", () => {
  setCachedPixel("a", { value: 1 }, { now: 1000, maxEntries: 2 });
  setCachedPixel("b", { value: 2 }, { now: 1000, maxEntries: 2 });
  assert.deepEqual(getCachedPixel("a", { now: 1000 }), { value: 1 });
  setCachedPixel("c", { value: 3 }, { now: 1000, maxEntries: 2 });

  assert.deepEqual(getCachedPixel("a", { now: 1000 }), { value: 1 });
  assert.equal(getCachedPixel("b", { now: 1000 }), null);
});
