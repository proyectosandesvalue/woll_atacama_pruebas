/**
 * Tool: list_documents (catálogo del corpus RAG).
 *
 * Devuelve solo metadatos de los documentos `ready`: título, editor, fecha,
 * páginas, chunks y tags. No devuelve contenido ni permite SQL del usuario.
 *
 * Sin caché: cada llamada consulta el estado actual de `rag.documents`. Un
 * documento nuevo aparece cuando pasa a `ready`; uno despublicado
 * (`superseded`) desaparece.
 *
 * Sirve para preguntas del tipo "¿qué información tienes cargada?",
 * "¿qué normas puedes consultar?" o "¿tienes documentos de calidad de aguas?".
 */

import { getDB } from "../../db/pool.js";
import { getDBConfig } from "../../db/config.js";

const MAX_LIMIT = 100;

function unavailable(tag = null) {
  return {
    total: 0,
    returned: 0,
    filter_tag: tag,
    documents: [],
    by_tag: {},
    reason: "fuente_no_disponible",
  };
}

/**
 * @param {{limit?: unknown, tag?: unknown}} args
 * @param {{db?: object, driver?: string}} [deps]
 */
export async function runListDocuments(args = {}, deps = {}) {
  const requested = Number(args.limit);
  const limit = Math.min(
    Number.isFinite(requested) && requested > 0 ? Math.floor(requested) : MAX_LIMIT,
    MAX_LIMIT
  );
  const tag =
    typeof args.tag === "string" && args.tag.trim() ? args.tag.trim() : null;

  let driver = deps.driver;
  if (!driver) {
    try {
      driver = getDBConfig().driver;
    } catch {
      return unavailable(tag);
    }
  }
  if (driver !== "postgres") return unavailable(tag);

  try {
    const db = deps.db || (await getDB());
    if (!db || typeof db.query !== "function") return unavailable(tag);

    const result = await db.query(
      `WITH latest AS (
         SELECT DISTINCT ON (d.slug)
                d.document_id, d.slug, d.title, d.publisher, d.published_at,
                d.page_count, d.tags, d.version
           FROM rag.documents d
          WHERE d.status = 'ready'
            AND ($2::text IS NULL OR $2 = ANY(d.tags))
          ORDER BY d.slug, d.version DESC
       )
       SELECT l.*,
              (SELECT count(*)::int
                 FROM rag.chunks c
                WHERE c.document_id = l.document_id) AS chunks,
              (SELECT count(*)::int FROM latest) AS total_docs
         FROM latest l
        ORDER BY l.slug
        LIMIT $1`,
      [limit, tag]
    );
    const rows = Array.isArray(result) ? result : result?.rows || [];

    const documents = rows.map((row) => ({
      slug: row.slug,
      title: row.title,
      publisher: row.publisher || null,
      published_at:
        row.published_at instanceof Date
          ? row.published_at.toISOString().slice(0, 10)
          : row.published_at || null,
      page_count: row.page_count ?? null,
      chunks: Number(row.chunks || 0),
      tags: Array.isArray(row.tags) ? row.tags : [],
    }));

    const byTag = {};
    for (const doc of documents) {
      for (const current of doc.tags) {
        byTag[current] = (byTag[current] || 0) + 1;
      }
    }

    return {
      total: Number(rows[0]?.total_docs ?? documents.length),
      returned: documents.length,
      filter_tag: tag,
      documents,
      by_tag: byTag,
      reason: null,
    };
  } catch (err) {
    console.error(
      "[list_documents] fallo de catálogo:",
      err?.code || err?.name || "error"
    );
    return unavailable(tag);
  }
}

export default {
  schema: {
    type: "function",
    function: {
      name: "list_documents",
      description:
        "Lista los documentos disponibles en el corpus RAG con sus metadatos " +
        "(título, año, editor, páginas, chunks y tags). Úsala cuando el usuario " +
        "pregunte qué información, documentos, normas o estudios tienes cargados, " +
        "o qué puede consultar. No devuelve el contenido de los documentos ni " +
        "citas textuales; para el contenido usa search_documents.",
      parameters: {
        type: "object",
        properties: {
          limit: {
            type: "integer",
            minimum: 1,
            maximum: MAX_LIMIT,
            description: `Máximo de documentos a listar (default ${MAX_LIMIT}).`,
          },
          tag: {
            type: "string",
            description:
              "Filtra por un tag exacto del corpus, por ejemplo 'agua', " +
              "'calidad_aguas', 'catastro' o 'nucleo'.",
          },
        },
        additionalProperties: false,
      },
    },
  },

  run: (args) => runListDocuments(args),
};
