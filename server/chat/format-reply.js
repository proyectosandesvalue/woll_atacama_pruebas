/**
 * Formato determinístico de las respuestas del chat.
 *
 * El frontend solo renderiza **negrita**, listas y tablas. Los encabezados
 * Markdown (`#`, `##`, `###`) se ven como texto literal, así que se convierten
 * a negrita. También se eliminan emojis y separadores horizontales.
 *
 * No toca el contenido dentro de bloques de código.
 */

const FENCE_RE = /^\s*```/;
const HEADING_RE = /^\s*#{1,6}\s+(.+?)\s*$/;
const LIST_HEADING_RE = /^(\s*[-*]\s+)#{1,6}\s+(.+?)\s*$/;
const EMPTY_HEADING_RE = /^\s*#{1,6}\s*$/;
const RULE_RE = /^\s*([-*_])\1{2,}\s*$/;
const EMOJI_RE =
  /\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*/gu;

function stripEmoji(value) {
  return value
    .replace(EMOJI_RE, (match) => (/^[©®™]$/.test(match) ? match : ""))
    .replace(/\u200D|\uFE0F/g, "");
}

function boldTitle(value) {
  const title = value.trim().replace(/^\*\*(.*)\*\*$/, "$1").trim();
  return `**${title}**`;
}

/**
 * @param {unknown} text
 * @returns {string}
 */
export function formatReply(text) {
  const source = String(text ?? "").replace(/\r\n?/g, "\n");
  const lines = source.split("\n");
  const output = [];
  let inFence = false;

  for (const line of lines) {
    if (FENCE_RE.test(line)) {
      inFence = !inFence;
      output.push(line);
      continue;
    }
    if (inFence) {
      output.push(line);
      continue;
    }
    if (EMPTY_HEADING_RE.test(line) || RULE_RE.test(line)) continue;

    const listHeading = line.match(LIST_HEADING_RE);
    if (listHeading) {
      output.push(`${listHeading[1]}${boldTitle(stripEmoji(listHeading[2]))}`);
      continue;
    }

    const heading = line.match(HEADING_RE);
    if (heading) {
      output.push(boldTitle(stripEmoji(heading[1])));
      continue;
    }

    output.push(
      stripEmoji(line)
        .replace(/#{2,}\s*/g, "")
        .replace(/[ \t]+$/g, "")
    );
  }

  return output.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
