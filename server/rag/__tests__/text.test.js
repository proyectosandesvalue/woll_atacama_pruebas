import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { ingestDocument } from "../pipeline.js";

test("ingesta dry-run de un texto legal genera chunks por artículo", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "woll-rag-text-"));
  try {
    const file = "ley-a.txt";
    await writeFile(
      path.join(dir, file),
      [
        "Código de Aguas",
        "",
        "Título I",
        "",
        "Artículo 1.- Las aguas son bienes nacionales de uso público.",
        "",
        "Artículo 2.- No se podrán constituir derechos de aprovechamiento en glaciares.",
        "",
        "Artículo 3.- La Dirección General de Aguas mantendrá el inventario de glaciares.",
      ].join("\n"),
      "utf8"
    );

    const result = await ingestDocument({
      entry: {
        file,
        slug: "ley-a",
        title: "Ley A",
        source_url: "https://www.bcn.cl/leychile/navegar?idNorma=1",
        license: "BCN Ley Chile, uso con atribución",
        copyright_cleared: true,
      },
      baseDir: dir,
      dryRun: true,
      config: { targetTokens: 50, overlapTokens: 10 },
    });

    assert.equal(result.status, "dry-run");
    assert.equal(result.pageCount, 1);
    assert.ok(result.chunks >= 2, `chunks=${result.chunks}`);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
