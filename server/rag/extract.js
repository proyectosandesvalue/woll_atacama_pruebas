import { RagError } from "./errors.js";

const HTML_ENTITIES = {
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
  uuml: "ü",
  Uuml: "Ü",
};

function decodeHtmlEntities(text) {
  return String(text).replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]+);/gi, (match, entity) => {
    if (entity[0] === "#") {
      const code =
        entity[1].toLowerCase() === "x"
          ? Number.parseInt(entity.slice(2), 16)
          : Number.parseInt(entity.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    return HTML_ENTITIES[entity] ?? HTML_ENTITIES[entity.toLowerCase()] ?? match;
  });
}

function htmlToText(html) {
  const text = String(html)
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<\/(p|div|section|article|header|footer|li|tr|h[1-6])>/gi, "\n\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  return decodeHtmlEntities(text)
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Extrae texto de archivos planos (Markdown, TXT o HTML).
 *
 * Para textos legales se conserva un solo "page" y el chunker usa los
 * encabezados (`Artículo`, `Título`, etc.) como sección de cita. No hay OCR:
 * un archivo vacío se rechaza.
 *
 * @param {Buffer|Uint8Array|string} buffer
 * @param {{ext?: string}} [opts]
 * @returns {{pages: string[], pageCount: number}}
 */
export function extractText(buffer, { ext = ".txt" } = {}) {
  const raw = Buffer.isBuffer(buffer)
    ? buffer.toString("utf8")
    : String(buffer ?? "");
  let text = raw.replace(/^\uFEFF/, "");
  const extension = String(ext || ".txt").toLowerCase();

  if (extension === ".html" || extension === ".htm") {
    text = htmlToText(text);
  } else if (extension === ".md" || extension === ".markdown") {
    text = text
      .replace(/^\s{0,3}#{1,6}\s+/gm, "")
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/__(.*?)__/g, "$1");
  }

  text = text.replace(/\r\n?/g, "\n").trim();
  if (!text) {
    throw new RagError("EMPTY_TEXT", "El archivo de texto no contiene texto.");
  }

  return { pages: [text], pageCount: 1 };
}

/**
 * Extrae texto página a página con pdfjs-dist.
 *
 * Reconstruye saltos de línea y párrafos usando la posición vertical de
 * cada fragmento. No hace OCR: si una página es una imagen, devuelve
 * texto vacío y el pipeline la marcará `needs_ocr`.
 *
 * @param {Buffer|Uint8Array} buffer
 * @param {{maxPages:number}} opts
 * @returns {Promise<{pages:string[], pageCount:number}>}
 */
export async function extractPdf(buffer, { maxPages }) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

  let doc;
  try {
    doc = await pdfjs.getDocument({
      data: new Uint8Array(buffer),
      useSystemFonts: true,
      isEvalSupported: false,
      disableFontFace: true,
      verbosity: 0,
    }).promise;
  } catch (err) {
    throw new RagError("PDF_UNREADABLE", "No se pudo abrir el PDF (corrupto o protegido).", {
      cause: err,
    });
  }

  try {
    if (doc.numPages > maxPages) {
      throw new RagError(
        "TOO_MANY_PAGES",
        `El PDF tiene ${doc.numPages} páginas (máximo ${maxPages}).`
      );
    }

    const pages = [];

    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n);
      const content = await page.getTextContent();

      let text = "";
      let lastY = null;
      let lastHeight = 10;

      for (const item of content.items) {
        if (typeof item.str !== "string") continue;

        const y = item.transform?.[5] ?? 0;
        const height = item.height || lastHeight;

        let addedBreak = false;
        if (lastY !== null && Math.abs(y - lastY) > 1) {
          // Salto grande → párrafo; salto pequeño → línea. Se normalizan
          // los saltos previos para no duplicar el de `hasEOL`.
          const isParagraph = Math.abs(y - lastY) > 1.8 * height;
          text = text.replace(/\n+$/, "");
          text += isParagraph ? "\n\n" : "\n";
          addedBreak = true;
        }

        text += item.str;

        // hasEOL marca fin de línea; no duplicar si ya lo agregó el delta.
        if (item.hasEOL && !addedBreak && !text.endsWith("\n")) text += "\n";

        lastY = y;
        lastHeight = height;
      }

      pages.push(text);
      page.cleanup();
    }

    return { pages, pageCount: doc.numPages };
  } finally {
    await doc.destroy();
  }
}
