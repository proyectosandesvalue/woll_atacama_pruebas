import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

import {
  buildManifestEntry,
  normalizeBcnJson,
  normalizeBcnXml,
  normalizeDate,
  resolveIdFromSearchXml,
  validateLegalList,
} from "../lib/bcn.mjs";
import { validateEntry } from "../../server/rag/manifest.js";

test("el listado de agua es válido y tiene normas verificadas", async () => {
  const raw = await readFile(new URL("../../rag/legal/norms.json", import.meta.url), "utf8");
  const data = JSON.parse(raw);
  const result = validateLegalList(data);

  assert.deepEqual(result.errors, []);
  assert.equal(result.ok, true);
  assert.ok(result.stats.total >= 20, `total=${result.stats.total}`);
  assert.ok(result.stats.verified >= 15, `verified=${result.stats.verified}`);
  assert.ok(result.stats.categories.agua === undefined);
  assert.ok(result.stats.categories.codigo_aguas >= 2);
  assert.ok(result.stats.categories.sanitario >= 5);
  assert.ok(result.stats.categories.calidad_aguas >= 3);
});

test("el listado de agricultura es válido y cubre las capas del visor", async () => {
  const raw = await readFile(new URL("../../rag/legal/agricultura.json", import.meta.url), "utf8");
  const data = JSON.parse(raw);
  const result = validateLegalList(data);

  assert.deepEqual(result.errors, []);
  assert.equal(result.ok, true);
  assert.equal(result.stats.total, 28);
  assert.ok(result.stats.verified >= 25, `verified=${result.stats.verified}`);
  assert.equal(data.cross_refs.length, 5);

  const layers = new Set(data.norms.flatMap((norm) => norm.layers));
  for (const layer of [
    "viveros_sag",
    "capacidad_uso_suelo",
    "red_canales",
    "catastro_plantas_embalaje",
    "camaras_frio",
  ]) {
    assert.ok(layers.has(layer), `falta la capa ${layer}`);
  }
});

test("el listado de minería es válido y cubre las capas del visor", async () => {
  const raw = await readFile(new URL("../../rag/legal/mineria.json", import.meta.url), "utf8");
  const data = JSON.parse(raw);
  const result = validateLegalList(data);

  assert.deepEqual(result.errors, []);
  assert.equal(result.ok, true);
  assert.equal(result.stats.total, 11);
  assert.equal(result.stats.verified, 11);
  assert.equal(data.cross_refs.length, 7);

  const layers = new Set(data.norms.flatMap((norm) => norm.layers));
  for (const layer of [
    "yacimientos",
    "relaves_mineros_sernageomin",
    "sonami_mapa_minero",
    "distritos_mineros",
  ]) {
    assert.ok(layers.has(layer), `falta la capa ${layer}`);
  }
});

test("el listado de energía es válido y cubre las capas del visor", async () => {
  const raw = await readFile(new URL("../../rag/legal/energia.json", import.meta.url), "utf8");
  const data = JSON.parse(raw);
  const result = validateLegalList(data);

  assert.deepEqual(result.errors, []);
  assert.equal(result.ok, true);
  assert.equal(result.stats.total, 19);
  assert.equal(result.stats.verified, 19);
  assert.equal(data.cross_refs.length, 8);

  const layers = new Set(data.norms.flatMap((norm) => norm.layers));
  for (const layer of [
    "energia_linea_transmision",
    "energia_linea_media_transmision",
    "subestaciones",
    "energia_plantas_solares",
    "energia_almacenamiento_combustibles",
    "energia_potencial_hidrobombeo",
  ]) {
    assert.ok(layers.has(layer), `falta la capa ${layer}`);
  }
});

test("el listado de riesgos es válido y cubre las capas del visor", async () => {
  const raw = await readFile(new URL("../../rag/legal/riesgos.json", import.meta.url), "utf8");
  const data = JSON.parse(raw);
  const result = validateLegalList(data);

  assert.deepEqual(result.errors, []);
  assert.equal(result.ok, true);
  assert.equal(result.stats.total, 10);
  assert.equal(result.stats.verified, 10);
  assert.equal(data.cross_refs.length, 7);

  const layers = new Set(data.norms.flatMap((norm) => norm.layers));
  for (const layer of [
    "volcanes_activos",
    "grandes_terremotos",
    "incendios_forestales",
    "puntos_criticos_invierno_2024",
    "remociones_masa",
  ]) {
    assert.ok(layers.has(layer), `falta la capa ${layer}`);
  }
});

test("el listado de planificación es válido y cubre las capas del visor", async () => {
  const raw = await readFile(
    new URL("../../rag/legal/planificacion.json", import.meta.url),
    "utf8"
  );
  const data = JSON.parse(raw);
  const result = validateLegalList(data);

  assert.deepEqual(result.errors, []);
  assert.equal(result.ok, true);
  assert.equal(result.stats.total, 15);
  assert.equal(result.stats.verified, 15);
  assert.equal(result.stats.unresolved, 0);
  assert.equal(data.local_instruments.length, 9);
  assert.equal(data.documents.length, 25);
  assert.equal(data.cross_refs.length, 4);

  const layers = new Set([
    ...data.norms.flatMap((norm) => norm.layers),
    ...data.local_instruments.flatMap((item) => item.layers),
  ]);
  for (const layer of [
    "plan_regulador_intercomunal_costero_norte",
    "plan_regulador_intercomunal_costero_sur",
    "borde_costero",
    "prc_caldera",
    "prc_chañaral",
    "prc_chañaral_el_salado",
    "prc_chañaral_flamenco",
    "prc_chañaral_portofino",
    "prc_copiapo",
    "prc_diego_almagro",
    "prc_freirina",
    "prc_huasco",
    "prc_vallenar",
    "limites_urbanos",
  ]) {
    assert.ok(layers.has(layer), `falta la capa ${layer}`);
  }

  const slugs = new Set();
  for (const document of data.documents) {
    validateEntry(document);
    assert.ok(!slugs.has(document.slug), `slug duplicado: ${document.slug}`);
    slugs.add(document.slug);
  }
  assert.ok(slugs.has("oguc-parte-1"));
  assert.ok(slugs.has("oguc-parte-2"));

  const pending = data.skipped.find(
    (item) => item.slug === "prc-vallenar-plan-base"
  );
  assert.ok(pending, "debe quedar registrada la brecha de Vallenar");
  assert.equal(pending.action, "pendiente_ocr");
});

test("el listado de suelo es válido y cubre las capas del visor", async () => {
  const raw = await readFile(
    new URL("../../rag/legal/suelo.json", import.meta.url),
    "utf8"
  );
  const data = JSON.parse(raw);
  const result = validateLegalList(data);

  assert.deepEqual(result.errors, []);
  assert.equal(result.ok, true);
  assert.equal(result.stats.total, 3);
  assert.equal(result.stats.verified, 3);
  assert.equal(result.stats.unresolved, 0);
  assert.equal(data.documents.length, 3);
  assert.equal(data.cross_refs.length, 13);

  const layers = new Set(data.norms.flatMap((norm) => norm.layers));
  assert.ok(layers.has("unidades_geomorfologicas"));

  const slugs = new Set();
  for (const document of data.documents) {
    validateEntry(document);
    assert.ok(!slugs.has(document.slug), `slug duplicado: ${document.slug}`);
    slugs.add(document.slug);
  }

  const reserved = data.skipped.filter((item) => item.action === "reservado_otros");
  assert.deepEqual(
    reserved.map((item) => item.slug).sort(),
    ["ley-20417-mma", "ley-21600-sbap"]
  );
  const dl701 = data.norms.find((norm) => norm.slug === "dl-701-fomento-forestal");
  assert.equal(dl701.consolidated, false);
});

test("el listado de otros es válido y cubre las capas del visor", async () => {
  const raw = await readFile(
    new URL("../../rag/legal/otros.json", import.meta.url),
    "utf8"
  );
  const data = JSON.parse(raw);
  const result = validateLegalList(data);

  assert.deepEqual(result.errors, []);
  assert.equal(result.ok, true);
  assert.equal(result.stats.total, 4);
  assert.equal(result.stats.verified, 4);
  assert.equal(result.stats.unresolved, 0);
  assert.equal(data.documents.length, 4);
  assert.equal(data.cross_refs.length, 7);

  const layers = new Set(data.norms.flatMap((norm) => norm.layers));
  for (const layer of ["bienes_nacionales_protegidos", "sistema_areas_protegidas"]) {
    assert.ok(layers.has(layer), `falta la capa ${layer}`);
  }

  const slugs = new Set();
  for (const document of data.documents) {
    validateEntry(document);
    assert.ok(!slugs.has(document.slug), `slug duplicado: ${document.slug}`);
    slugs.add(document.slug);
  }

  const snaspe = data.skipped.find((item) => item.slug === "ley-18362-snaspe");
  assert.ok(snaspe, "debe quedar registrada la derogación del SNASPE");
  assert.equal(snaspe.action, "derogada");

  for (const slug of [
    "ley-21600-sbap",
    "ley-20417-mma",
    "dl-1939-bienes-estado",
    "ley-19473-caza",
  ]) {
    assert.ok(slugs.has(slug), `falta el documento ${slug}`);
  }
});

test("el listado de clima es válido y cubre las capas del visor", async () => {
  const raw = await readFile(
    new URL("../../rag/legal/clima.json", import.meta.url),
    "utf8"
  );
  const data = JSON.parse(raw);
  const result = validateLegalList(data);

  assert.deepEqual(result.errors, []);
  assert.equal(result.ok, true);
  assert.equal(result.stats.total, 7);
  assert.equal(result.stats.verified, 7);
  assert.equal(result.stats.unresolved, 0);
  assert.equal(data.documents.length, 7);
  assert.equal(data.cross_refs.length, 16);
  assert.equal(
    data.norms.filter((norm) => norm.category === "plan_sectorial").length,
    4
  );

  const layers = new Set(data.norms.flatMap((norm) => norm.layers));
  for (const layer of [
    "zonas_climaticas",
    "arclim_hot_days",
    "arclim_spi",
    "copernicus_moisture_index",
    "estacion_precip",
  ]) {
    assert.ok(layers.has(layer), `falta la capa ${layer}`);
  }

  const slugs = new Set();
  for (const document of data.documents) {
    validateEntry(document);
    assert.ok(!slugs.has(document.slug), `slug duplicado: ${document.slug}`);
    slugs.add(document.slug);
  }

  const policies = data.skipped.filter((item) => item.action === "politica");
  assert.deepEqual(
    policies.map((item) => item.slug).sort(),
    ["eclp", "plan-nacional-adaptacion"]
  );
  const regional = data.skipped.find((item) => item.slug === "parcc-atacama");
  assert.equal(regional.action, "no_en_bcn");
});

test("normaliza la respuesta JSON de una norma", () => {
  const result = normalizeBcnJson({
    id_norma: 5605,
    titulo: "CÓDIGO DE AGUAS",
    organismo: ["MINISTERIO DE JUSTICIA"],
    fecha_publicacion: "1981-10-29",
    fecha_version: "2026-10-09",
    articulos: [
      { numero: "1", texto: "Las aguas se dividen en marítimas y terrestres." },
      { numero: "5", texto: "No se podrán constituir derechos de aprovechamiento en glaciares." },
    ],
  });

  assert.equal(result.id, 5605);
  assert.match(result.text, /CÓDIGO DE AGUAS/);
  assert.match(result.text, /Artículo 1\.- Las aguas/);
  assert.match(result.text, /Artículo 5\.- No se podrán/);
  assert.equal(result.publication, "1981-10-29");
  assert.equal(result.version, "2026-10-09");
});

test("normaliza la respuesta XML y conserva los encabezados legales", () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<Norma normaId="5605" fechaVersion="2026-10-09">
  <Identificador>
    <TiposNumeros><TipoNumero><Tipo>Decreto con Fuerza de Ley</Tipo><Numero>1122</Numero></TipoNumero></TiposNumeros>
    <Organismos><Organismo>MINISTERIO DE JUSTICIA</Organismo></Organismos>
    <FechaPublicacion>1981-10-29</FechaPublicacion>
    <TituloNorma>FIJA TEXTO DEL CODIGO DE AGUAS</TituloNorma>
  </Identificador>
  <EstructurasFuncionales>
    <EstructuraFuncional tipoParte="Título" numeroParte="I">
      <Texto>Disposiciones generales</Texto>
    </EstructuraFuncional>
    <EstructuraFuncional tipoParte="Artículo" numeroParte="1">
      <Texto>Las aguas se dividen en marítimas y terrestres.</Texto>
    </EstructuraFuncional>
    <EstructuraFuncional tipoParte="Artículo" numeroParte="5">
      <Texto>No se podrán constituir derechos de aprovechamiento en glaciares.</Texto>
    </EstructuraFuncional>
  </EstructurasFuncionales>
</Norma>`;

  const result = normalizeBcnXml(xml);
  assert.equal(result.id, 5605);
  assert.match(result.text, /FIJA TEXTO DEL CODIGO DE AGUAS/);
  assert.match(result.text, /Título I\.-/);
  assert.match(result.text, /Artículo 1\.-/);
  assert.match(result.text, /Artículo 5\.-/);
  assert.equal(result.version, "2026-10-09");
});

test("resuelve idNorma desde una búsqueda XML", () => {
  const xml = `<Normas>
    <Norma><Id>111</Id><Tipo>Ley</Tipo><Numero>21075</Numero></Norma>
    <Norma><Id>222</Id><Tipo>Decreto</Tipo><Numero>90</Numero></Norma>
  </Normas>`;
  assert.equal(resolveIdFromSearchXml(xml, { numero: "90", tipo: "Decreto" }), 222);
  assert.equal(resolveIdFromSearchXml(xml, { numero: "999" }), 111);
  assert.equal(resolveIdFromSearchXml("<Normas></Normas>"), null);
});

test("construye una entrada de manifiesto con licencia y tags", () => {
  const entry = buildManifestEntry(
    {
      slug: "codigo-de-aguas",
      title: "Código de Aguas",
      category: "codigo_aguas",
      tags: ["agua", "glaciares"],
      license_cleared: true,
      id_norma: 5605,
      source_url: "https://www.bcn.cl/leychile/navegar?idNorma=5605",
    },
    { publication: "1981-10-29" }
  );

  assert.equal(entry.file, "inbox/legal/codigo-de-aguas.txt");
  assert.equal(entry.copyright_cleared, true);
  assert.equal(entry.publisher, "BCN");
  assert.ok(entry.tags.includes("normativa"));
  assert.ok(entry.tags.includes("bcn"));
  assert.ok(entry.tags.includes("codigo_aguas"));
});

test("normaliza fechas de BCN", () => {
  assert.equal(normalizeDate("1981-10-29"), "1981-10-29");
  assert.equal(normalizeDate("29-10-1981"), "1981-10-29");
  assert.equal(normalizeDate("29/10/1981"), "1981-10-29");
  assert.equal(normalizeDate(""), null);
  assert.equal(normalizeDate("sin fecha"), null);
});
