/**
 * Utilidades puras para la ingesta de normas de BCN Ley Chile.
 *
 * No hacen red: validan el listado curado y convierten las respuestas
 * documentadas de BCN (XML o JSON) a texto plano con encabezados que el
 * chunker legal reconoce (`Artículo`, `Título`, `Capítulo`).
 */

import { SLUG_RE } from "../../server/rag/manifest.js";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  aacute: "á",
  eacute: "é",
  iacute: "í",
  oacute: "ó",
  uacute: "ú",
  ntilde: "ñ",
  Aacute: "Á",
  Eacute: "É",
  Iacute: "Í",
  Oacute: "Ó",
  Uacute: "Ú",
  Ntilde: "Ñ",
};

export function decodeEntities(value) {
  return String(value ?? "").replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]+);/gi, (match, entity) => {
    if (entity[0] === "#") {
      const code =
        entity[1].toLowerCase() === "x"
          ? Number.parseInt(entity.slice(2), 16)
          : Number.parseInt(entity.slice(1), 10);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : match;
    }
    return ENTITIES[entity] ?? ENTITIES[entity.toLowerCase()] ?? match;
  });
}

export function stripTags(value) {
  return decodeEntities(
    String(value ?? "")
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
      .replace(/<\/(p|div|section|article|li|tr|h[1-6])>/gi, "\n\n")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function normalizeDate(value) {
  if (!value) return null;
  const text = String(value).trim();
  if (DATE_RE.test(text.slice(0, 10))) return text.slice(0, 10);
  const match = text.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (match) {
    return `${match[3]}-${match[2].padStart(2, "0")}-${match[1].padStart(2, "0")}`;
  }
  return null;
}

function asArray(value) {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (value === undefined || value === null || value === "") return [];
  return [value];
}

function xmlAttr(attrs, name) {
  const match = String(attrs ?? "").match(
    new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, "i")
  );
  return match ? decodeEntities(match[1]) : null;
}

function xmlTag(xml, tag) {
  const match = String(xml ?? "").match(
    new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, "i")
  );
  return match ? stripTags(match[1]) : null;
}

function xmlTags(xml, tag) {
  const out = [];
  const re = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, "gi");
  let match;
  while ((match = re.exec(String(xml ?? ""))) !== null) {
    const value = stripTags(match[1]);
    if (value) out.push(value);
  }
  return out;
}

/**
 * Normaliza la respuesta JSON documentada de `/servicio/7.2/`.
 * @param {object} payload
 */
export function normalizeBcnJson(payload) {
  const data = payload?.norma || payload?.data?.norma || payload?.data || payload || {};
  const id = data.id_norma ?? data.idNorma ?? data.normaId ?? null;
  const title =
    data.titulo ?? data.titulo_norma ?? data.title ?? data.TituloNorma ?? "";
  const organism = asArray(data.organismo ?? data.organismos ?? data.Organismo);
  const publication = normalizeDate(
    data.fecha_publicacion ?? data.fechaPublicacion ?? data.fecha_publicacion_diario
  );
  const version = normalizeDate(
    data.fecha_version ?? data.fechaVersion ?? data.version
  );
  const articles = Array.isArray(data.articulos) ? data.articulos : [];

  let body = "";
  if (articles.length > 0) {
    body = articles
      .map((article) => {
        const number =
          article.numero ?? article.numeroParte ?? article.id_parte ?? "";
        const text = stripTags(
          article.texto ?? article.text ?? article.contenido ?? ""
        );
        if (!text) return "";
        return `${number ? `Artículo ${number}.- ` : ""}${text}`;
      })
      .filter(Boolean)
      .join("\n\n");
  } else {
    body = stripTags(
      data.texto ?? data.contenido ?? data.cuerpo ?? data.text ?? ""
    );
  }

  const header = [
    title,
    organism.join(", "),
    publication ? `Publicación: ${publication}` : "",
    version ? `Versión: ${version}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const text = [header, body].filter(Boolean).join("\n\n").trim();
  if (!text) {
    throw new Error("La respuesta JSON de BCN no contiene texto reconocible.");
  }

  return { id, title, organism, publication, version, text };
}

/**
 * Normaliza la respuesta XML documentada de `/servicio/7/`.
 * @param {string} xml
 */
export function normalizeBcnXml(xml) {
  const source = String(xml ?? "");
  const rawId =
    xmlAttr(source.match(/<Norma\b([^>]*)>/i)?.[1] ?? "", "normaId") ||
    xmlTag(source, "Id") ||
    null;
  const id = rawId && /^\d+$/.test(String(rawId)) ? Number(rawId) : rawId;
  const title = xmlTag(source, "TituloNorma") || "";
  const organism = xmlTags(source, "Organismo");
  const publication = normalizeDate(xmlTag(source, "FechaPublicacion"));
  const version = normalizeDate(
    xmlAttr(source.match(/<Norma\b([^>]*)>/i)?.[1] ?? "", "fechaVersion") ||
      xmlTag(source, "FechaVersion")
  );

  const structures =
    source.match(/<EstructurasFuncionales\b[^>]*>[\s\S]*?<\/EstructurasFuncionales>/i)?.[0] ||
    source;

  let body = structures
    .replace(/<EstructuraFuncional\b([^>]*)>/gi, (_match, attrs) => {
      const tipo = xmlAttr(attrs, "tipoParte") || "Sección";
      const numero = xmlAttr(attrs, "numeroParte") || "";
      return `\n\n${tipo}${numero ? ` ${numero}` : ""}.- `;
    })
    .replace(/<\/EstructuraFuncional>/gi, "\n\n")
    .replace(/<Texto>/gi, "\n")
    .replace(/<\/Texto>/gi, "\n");

  body = stripTags(body);

  const header = [
    title,
    organism.join(", "),
    publication ? `Publicación: ${publication}` : "",
    version ? `Versión: ${version}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const text = [header, body].filter(Boolean).join("\n\n").trim();
  if (!text) {
    throw new Error("La respuesta XML de BCN no contiene texto reconocible.");
  }

  return { id, title, organism, publication, version, text };
}

/**
 * Extrae el `idNorma` de una respuesta de búsqueda XML de BCN. Intenta
 * coincidir por número/tipo y, si no, devuelve el primer id encontrado.
 *
 * @param {string} xml
 * @param {{numero?: string, tipo?: string}} [expected]
 * @returns {number|null}
 */
export function resolveIdFromSearchXml(xml, expected = {}) {
  const source = String(xml ?? "");
  const ids = [...source.matchAll(/<(?:Id|idNorma|id_norma)>\s*(\d+)\s*<\//gi)].map(
    (match) => Number(match[1])
  );
  if (ids.length === 0) return null;

  const blocks = [...source.matchAll(/<Norma\b[^>]*>([\s\S]*?)<\/Norma>/gi)];
  const normalize = (value) => String(value ?? "").replace(/[.\s]/g, "").toLowerCase();
  const wantedNumber = normalize(expected.numero);
  const wantedType = normalize(expected.tipo);

  for (const block of blocks) {
    const inner = block[1];
    const number = normalize(xmlTag(inner, "Numero") || xmlTag(inner, "numero"));
    const type = normalize(xmlTag(inner, "Tipo") || xmlTag(inner, "tipo"));
    const id =
      Number(xmlTag(inner, "Id") || xmlTag(inner, "idNorma") || xmlTag(inner, "id_norma")) ||
      null;
    if (!id) continue;
    const numberMatches = !wantedNumber || number === wantedNumber;
    const typeMatches = !wantedType || type.includes(wantedType) || wantedType.includes(type);
    if (numberMatches && typeMatches) return id;
  }

  return ids[0];
}

/**
 * Valida el listado curado `rag/legal/norms.json`.
 *
 * @param {any} data
 */
export function validateLegalList(data) {
  const errors = [];
  const warnings = [];
  const norms = Array.isArray(data?.norms) ? data.norms : [];

  if (!Array.isArray(data?.norms)) {
    errors.push("Falta el arreglo 'norms'.");
  }

  const seen = new Set();
  for (const [index, norm] of norms.entries()) {
    const where = `norms[${index}] (${norm?.slug || "sin slug"})`;
    if (!SLUG_RE.test(norm?.slug || "")) errors.push(`${where}: slug inválido.`);
    if (seen.has(norm?.slug)) errors.push(`${where}: slug duplicado.`);
    seen.add(norm?.slug);

    for (const field of ["title", "category", "tipo", "numero"]) {
      if (!norm?.[field]) errors.push(`${where}: falta '${field}'.`);
    }
    if (!Number.isInteger(norm?.year)) errors.push(`${where}: 'year' debe ser entero.`);
    if (
      norm?.id_norma !== null &&
      norm?.id_norma !== undefined &&
      !Number.isInteger(norm.id_norma)
    ) {
      errors.push(`${where}: 'id_norma' debe ser entero o null.`);
    }
    if (!norm?.id_norma && !norm?.bcn_query) {
      errors.push(`${where}: falta 'id_norma' o 'bcn_query'.`);
    }
    if (norm?.source_url && !/^https:\/\//i.test(norm.source_url)) {
      errors.push(`${where}: 'source_url' debe usar https://.`);
    }
    if (norm?.published_at && !DATE_RE.test(norm.published_at)) {
      errors.push(`${where}: 'published_at' debe ser YYYY-MM-DD o null.`);
    }
    if (!Array.isArray(norm?.tags)) errors.push(`${where}: 'tags' debe ser arreglo.`);
    if (!Array.isArray(norm?.layers)) errors.push(`${where}: 'layers' debe ser arreglo.`);
    if (typeof norm?.license_cleared !== "boolean") {
      errors.push(`${where}: 'license_cleared' debe ser booleano.`);
    }

    if (!norm?.id_norma) warnings.push(`${where}: sin id_norma; se resolverá con bcn_query.`);
    if (norm?.verified === false) warnings.push(`${where}: pendiente de verificación.`);
  }

  const categories = {};
  for (const norm of norms) {
    categories[norm.category] = (categories[norm.category] || 0) + 1;
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    stats: {
      total: norms.length,
      verified: norms.filter((norm) => norm.verified === true).length,
      unresolved: norms.filter((norm) => !norm.id_norma).length,
      licenseCleared: norms.filter((norm) => norm.license_cleared === true).length,
      categories,
    },
  };
}

/**
 * Construye la entrada del manifiesto RAG para una norma.
 *
 * @param {object} norm
 * @param {{id?: number|null, title?: string, publication?: string|null}} normalized
 * @param {{license?: string}} [opts]
 */
export function buildManifestEntry(norm, normalized = {}, opts = {}) {
  const id = norm.id_norma || normalized.id || null;
  const sourceUrl =
    norm.source_url ||
    (id ? `https://www.bcn.cl/leychile/navegar?idNorma=${id}` : null);
  if (!sourceUrl) {
    throw new Error(`${norm.slug}: falta source_url o id_norma.`);
  }

  const tags = [
    ...new Set(
      [...(norm.tags || []), "normativa", "bcn", norm.category].filter(Boolean)
    ),
  ];

  return {
    file: `inbox/legal/${norm.slug}.txt`,
    slug: norm.slug,
    title: norm.title || normalized.title || norm.slug,
    source_url: sourceUrl,
    publisher: "BCN",
    license:
      opts.license ||
      norm.license ||
      "BCN Ley Chile; CC BY-NC-ND 4.0; texto legal fuera de derecho de autor; atribución a Ley Chile – BCN.",
    language: "es",
    published_at: norm.published_at || normalized.publication || null,
    copyright_cleared: norm.license_cleared === true,
    tags,
  };
}
