import test from "node:test";
import assert from "node:assert/strict";

import { _resetGeoReaderForTests, resolveGeo } from "../geo.js";

function fakeReader(record) {
  return { get: () => record };
}

test("normaliza país, región y ciudad desde un MMDB", () => {
  _resetGeoReaderForTests();
  const geo = resolveGeo("1.2.3.4", {
    reader: fakeReader({
      country: { iso_code: "cl" },
      subdivisions: [{ names: { es: "Atacama" } }],
      city: { names: { es: "Copiapó" } },
    }),
  });
  assert.deepEqual(geo, {
    country: "CL",
    region: "Atacama",
    city: "Copiapó",
    source: "dbip",
  });
});

test("usa nombres en inglés si no hay español", () => {
  _resetGeoReaderForTests();
  const geo = resolveGeo("1.2.3.4", {
    reader: fakeReader({
      country: { iso_code: "CL" },
      subdivisions: [{ names: { en: "Atacama" } }],
      city: { names: { en: "Copiapo" } },
    }),
  });
  assert.equal(geo.region, "Atacama");
  assert.equal(geo.city, "Copiapo");
});

test("sin base ni match cae al país de los headers", () => {
  const previous = process.env.GEOIP_CITY_DB;
  process.env.GEOIP_CITY_DB = "/tmp/geodb-inexistente-51.mmdb";
  _resetGeoReaderForTests();
  const geo = resolveGeo("1.2.3.4", { country: "cl" });
  assert.equal(geo.country, "CL");
  assert.equal(geo.region, null);
  assert.equal(geo.city, null);
  assert.equal(geo.source, "headers");
  if (previous === undefined) delete process.env.GEOIP_CITY_DB;
  else process.env.GEOIP_CITY_DB = previous;
});

test("sin IP ni país no inventa geografía", () => {
  const geo = resolveGeo(undefined, { country: null });
  assert.equal(geo.country, null);
  assert.equal(geo.region, null);
  assert.equal(geo.city, null);
  assert.equal(geo.source, "none");
});
