import test from "node:test";
import assert from "node:assert/strict";

import { formatReply } from "../format-reply.js";

test("convierte encabezados markdown a negrita", () => {
  const out = formatReply(
    "### 1. Información Geoespacial\nTexto\n\n## 2. Documentos\nMás texto"
  );
  assert.equal(
    out,
    "**1. Información Geoespacial**\nTexto\n\n**2. Documentos**\nMás texto"
  );
});

test("no duplica la negrita si el encabezado ya la tenía", () => {
  assert.equal(formatReply("### **1. Título**"), "**1. Título**");
});

test("convierte encabezados dentro de listas", () => {
  assert.equal(formatReply("- ### Título"), "- **Título**");
});

test("elimina emojis y separadores, pero conserva N° y °C", () => {
  const out = formatReply(
    "### Título ✅\nEl D.S. N° 50 fija 25 °C.\n---\nTexto 🚀 final"
  );
  assert.equal(out, "**Título**\nEl D.S. N° 50 fija 25 °C.\nTexto  final");
});

test("conserva el contenido de los bloques de código", () => {
  const source = "Antes\n```\n### no tocar 😀\n```\nDespués";
  assert.equal(formatReply(source), source);
});

test("conserva el numeral simple y las tablas", () => {
  const source = "artículo #5\n| a | b |\n|---|---|\n| 1 | 2 |";
  assert.equal(formatReply(source), source);
});

test("texto vacío devuelve cadena vacía", () => {
  assert.equal(formatReply(""), "");
  assert.equal(formatReply(null), "");
});
