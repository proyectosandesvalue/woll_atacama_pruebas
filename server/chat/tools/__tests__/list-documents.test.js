import test from "node:test";
import assert from "node:assert/strict";

import tool, { runListDocuments } from "../list-documents.js";

function fakeDb(rows = [], onQuery = null) {
  return {
    async query(sql, params) {
      if (onQuery) onQuery(sql, params);
      return rows;
    },
  };
}

test("schema de list_documents", () => {
  assert.equal(tool.schema.function.name, "list_documents");
  assert.deepEqual(tool.schema.function.parameters.required, undefined);
  assert.equal(tool.schema.function.parameters.additionalProperties, false);
  assert.equal(tool.schema.function.parameters.properties.limit.maximum, 100);
});

test("devuelve fuente_no_disponible fuera de PostgreSQL", async () => {
  const out = await runListDocuments({}, { driver: "supabase" });
  assert.equal(out.reason, "fuente_no_disponible");
  assert.equal(out.total, 0);
  assert.deepEqual(out.documents, []);
});

test("lista metadatos, total y conteo por tag", async () => {
  const out = await runListDocuments(
    {},
    {
      driver: "postgres",
      db: fakeDb([
        {
          slug: "ds-50-2023-glaciares-dga",
          title: "D.S. 50/2023 glaciares",
          publisher: "BCN",
          published_at: new Date("2024-01-11T00:00:00Z"),
          page_count: 4,
          tags: ["agua", "glaciares"],
          chunks: 10,
          total_docs: 2,
        },
        {
          slug: "ds-90-2000-riles",
          title: "D.S. 90/2000 RILes",
          publisher: "BCN",
          published_at: "2001-03-07",
          page_count: 16,
          tags: ["agua", "calidad_aguas"],
          chunks: 30,
          total_docs: 2,
        },
      ]),
    }
  );

  assert.equal(out.reason, null);
  assert.equal(out.total, 2);
  assert.equal(out.returned, 2);
  assert.equal(out.documents[0].published_at, "2024-01-11");
  assert.equal(out.documents[1].published_at, "2001-03-07");
  assert.equal(out.documents[0].chunks, 10);
  assert.deepEqual(out.by_tag, {
    agua: 2,
    glaciares: 1,
    calidad_aguas: 1,
  });
});

test("aplica límite y filtro por tag", async () => {
  let captured = null;
  await runListDocuments(
    { limit: 5, tag: "agua" },
    {
      driver: "postgres",
      db: fakeDb([], (sql, params) => {
        captured = params;
      }),
    }
  );
  assert.deepEqual(captured, [5, "agua"]);
});

test("refleja altas y bajas del corpus sin caché", async () => {
  const first = {
    slug: "doc-1",
    title: "Documento 1",
    publisher: "BCN",
    published_at: "2024-01-01",
    page_count: 1,
    tags: ["agua"],
    chunks: 1,
    total_docs: 1,
  };
  const second = {
    ...first,
    slug: "doc-2",
    title: "Documento 2",
    total_docs: 2,
  };

  let rows = [first];
  const db = {
    async query() {
      return rows;
    },
  };

  const one = await runListDocuments({}, { driver: "postgres", db });
  assert.equal(one.total, 1);

  rows = [{ ...first, total_docs: 2 }, second];
  const two = await runListDocuments({}, { driver: "postgres", db });
  assert.equal(two.total, 2);

  rows = [];
  const none = await runListDocuments({}, { driver: "postgres", db });
  assert.equal(none.total, 0);
  assert.deepEqual(none.documents, []);
});

test("un error de BD se degrada a fuente_no_disponible", async () => {
  const db = {
    async query() {
      throw new Error("db down");
    },
  };
  const out = await runListDocuments(
    { tag: "agua" },
    { driver: "postgres", db }
  );
  assert.equal(out.reason, "fuente_no_disponible");
  assert.equal(out.filter_tag, "agua");
});
