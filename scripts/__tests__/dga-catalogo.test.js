import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

import { SLUG_RE } from "../../server/rag/manifest.js";

const catalogUrl = new URL("../../rag/legal/dga-catalogo.json", import.meta.url);
const normsUrl = new URL("../../rag/legal/norms.json", import.meta.url);

test("el catálogo DGA conserva el inventario y no duplica URLs", async () => {
  const catalog = JSON.parse(await readFile(catalogUrl, "utf8"));
  const docs = catalog.documents;

  assert.equal(catalog.summary.entries_listed, 127);
  assert.equal(catalog.summary.unique_documents, 124);
  assert.equal(docs.length, 124);
  assert.equal(catalog.summary.duplicate_urls, 3);

  const urls = new Set();
  const slugs = new Set();
  for (const doc of docs) {
    assert.match(doc.slug, SLUG_RE, `slug inválido: ${doc.slug}`);
    assert.ok(!slugs.has(doc.slug), `slug duplicado: ${doc.slug}`);
    assert.ok(!urls.has(doc.source_url), `URL duplicada: ${doc.source_url}`);
    slugs.add(doc.slug);
    urls.add(doc.source_url);

    assert.ok(doc.title.trim().length > 0, `${doc.slug}: título vacío`);
    assert.match(doc.source_url, /^https:\/\//i, `${doc.slug}: source_url no es https`);
    assert.ok(doc.filename.trim().length > 0, `${doc.slug}: filename vacío`);
    assert.ok(["Leyes", "Normativa de Aguas", "Circulares"].includes(doc.section));
    assert.ok(
      ["nucleo", "criterio", "procedimiento", "historico", "referencia", "cross_ref"].includes(
        doc.priority
      ),
      `${doc.slug}: prioridad desconocida`
    );
  }
});

test("el catálogo DGA identifica el núcleo y los PDF escaneados", async () => {
  const catalog = JSON.parse(await readFile(catalogUrl, "utf8"));
  const core = catalog.documents.filter((doc) => doc.priority === "nucleo");

  assert.equal(core.length, 22);
  for (const doc of core) {
    assert.ok(doc.bcn_id, `${doc.slug}: falta bcn_id`);
  }

  assert.deepEqual(catalog.summary.scanned_core, [
    "ds-14-2012",
    "ds-177-2012",
    "ds-203-2013",
    "ds-50-2015",
    "ds-53-2020",
  ]);
});

test("el listado de agua incorpora el núcleo DGA y corrige el D.S. 50", async () => {
  const norms = JSON.parse(await readFile(normsUrl, "utf8"));
  const bySlug = new Map(norms.norms.map((norm) => [norm.slug, norm]));

  assert.equal(norms.norms.length, 40);
  assert.equal(norms.norms.filter((norm) => norm.verified === true).length, 38);
  assert.equal(norms.norms.filter((norm) => !norm.id_norma).length, 2);

  assert.ok(!bySlug.has("ds-50-2015-reglamento-servicios-sanitarios-rurales"));
  const ds50 = bySlug.get("ds-50-2020-reglamento-servicios-sanitarios-rurales");
  assert.ok(ds50, "falta el D.S. 50 de servicios sanitarios rurales");
  assert.equal(ds50.id_norma, 1150724);
  assert.equal(ds50.year, 2020);
  assert.equal(ds50.published_at, "2020-10-19");

  for (const slug of [
    "ley-21841-2026-prorroga-regularizacion",
    "ley-21740-2025-fiscalizacion",
    "ley-21671-2024-escasez-hidrica",
    "ley-21586-2023-perfeccionamiento",
    "ds-53-2025-derechos-in-situ",
    "ds-58-2023-planes-estrategicos",
    "ds-53-2020-monitoreo-extracciones",
    "ds-50-2015-obras-mayores",
    "ds-203-2013-aguas-subterraneas",
    "ds-14-2012-caudal-ecologico",
    "ds-1220-1997-catastro-publico",
    "ds-187-1983-organizaciones-usuarios",
    "ds-743-2005-tabla-equivalencias",
    "ds-177-2012-tabla-equivalencias",
    "ds-189-2010-art-129-bis-21",
    "ds-138-2009-embalses",
    "ds-51-2023-fondo-investigacion",
    "ds-52-2023-coordinacion-investigacion",
    "res-dga-4000-2023",
  ]) {
    assert.ok(bySlug.has(slug), `falta ${slug} en norms.json`);
  }

  const ids = norms.norms
    .map((norm) => norm.id_norma)
    .filter((id) => Number.isInteger(id));
  assert.equal(new Set(ids).size, ids.length, "hay idNorma duplicados en norms.json");
});
