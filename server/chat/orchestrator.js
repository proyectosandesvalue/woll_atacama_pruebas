/**
 * Orquestador del chat IA.
 *
 * Bucle ReAct: hasta N pasos (ORCHESTRATOR_MAX_ITERATIONS, default 3).
 * En cada paso el LLM decide si llamar tools o responder.
 * En el último paso, toolChoice: "none" fuerza la respuesta de texto.
 *
 * El geojson y las filas completas van a `ctx.raw` (almacén por invocación)
 * y NO se envían al LLM. El LLM ve solo metadatos + muestra reducida.
 */

import { getLLM } from "../llm/provider.js";
import { getToolDefinitions } from "./tools.js";
import { runTool } from "./runners.js";
import { buildSystemPrompt } from "./prompts.js";
import { buildChartsFromHistory } from "./charts.js";
import { compact, buildGeojsonLayersFromCtx, buildEvidence } from "./evidence.js";
import { maybeFetchFeaturesForStyle } from "./post-process.js";
import { formatReply } from "./format-reply.js";
import { getCatalog } from "./catalog.js";
import { getDB } from "../db/pool.js";
import { getDocumentSettings } from "../rag/settings.js";

const DEFAULT_BUDGET_MS = 8000;
const DEFAULT_MAX_ITERATIONS = 3;

/** Log de diagnóstico: activar con ORCHESTRATOR_DEBUG=1 */
const DEBUG = /^(1|true|yes)$/i.test(process.env.ORCHESTRATOR_DEBUG || "");
function dbg(...args) {
  if (DEBUG) console.log("[orchestrator]", ...args);
}

// El paso de síntesis (isLast) no ofrece tools. Sin esta nota, Gemini 3
// intenta emitir una function call igual y responde con
// finish_reason="malformed_function_call" y contenido vacío.
const SYNTHESIS_NO_TOOLS_NOTE =
  "\n\nEn este turno NO hay herramientas disponibles. " +
  "No intentes invocar funciones; responde en texto con la información disponible. " +
  "Si la evidencia incluye un campo count o total, ese es el valor exacto: " +
  "no uses otros números que aparezcan en el contexto (coordenadas, promedios, porcentajes).";

export async function runOrchestrator({ text, history = [], sessionId = null, timing = null }) {
  const budgetMs =
    Number(process.env.ORCHESTRATOR_BUDGET_MS) || DEFAULT_BUDGET_MS;
  const maxSteps =
    Number(process.env.ORCHESTRATOR_MAX_ITERATIONS) || DEFAULT_MAX_ITERATIONS;

  if (maxSteps < 1) {
    throw new Error("ORCHESTRATOR_MAX_ITERATIONS debe ser >= 1");
  }

  const RESERVE_MS = 500;
  const deadline = Date.now() + budgetMs;
  timing?.mark("orchestrator.start");

  const llm = await getLLM();
  const systemStarted = Date.now();
  const system = await buildSystemPrompt(text, history);
  timing?.mark("orchestrator.system_prompt", {
    duration_ms: Date.now() - systemStarted,
  });

  // 18-F: si el RAG está desactivado, la tool no se ofrece al LLM.
  let documentsEnabled = true;
  try {
    const db = await getDB();
    const docSettings = await getDocumentSettings({ db });
    documentsEnabled = docSettings.enabled;
  } catch {
    // INV-5: sin BD se mantiene el default; la tool se defiende igual.
  }
  const toolDefinitions = getToolDefinitions({ documentsEnabled });

  dbg(
    `budget=${budgetMs}ms maxSteps=${maxSteps} model=${process.env.LLM_MODEL}`
  );

  const ctx = {
    raw: new Map(),
    trace: [],
    documentPassages: [],
    documentSearch: { attempted: false, found: 0, reason: null },
  };

  const messages = [];
  for (const h of history) {
    if (h && (h.role === "user" || h.role === "assistant")) {
      messages.push({ role: h.role, content: String(h.content || "") });
    }
  }
  messages.push({ role: "user", content: String(text || "").trim() });

  let step = 0;
  // El corte del bucle depende de maxSteps y del deadline, no de una condición estática.
  // eslint-disable-next-line no-constant-condition
  while (true) {
    step += 1;
    const isLast = step >= maxSteps || Date.now() > deadline - RESERVE_MS;

    let response;
    const t1 = Date.now();
    const MAX_RETRIES = 2;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        response = await llm.chat({
          system: isLast ? `${system}${SYNTHESIS_NO_TOOLS_NOTE}` : system,
          messages,
          tools: toolDefinitions,
          toolChoice: isLast ? "none" : "auto",
          reasoningEffort: "low",
          sessionId,
        });

        // Gemini 3 puede devolver finish_reason="malformed_function_call"
        // con contenido vacío. Un reintento lo resuelve en la práctica.
        const empty =
          !(response.content || "").trim() &&
          (!response.toolCalls || response.toolCalls.length === 0);
        if (empty && attempt < MAX_RETRIES) {
          dbg(`step ${step}: respuesta vacía, reintento ${attempt + 1}`);
          continue;
        }

        break;
      } catch (err) {
        const isRetryable = err?.retryable === true;
        const hasRetriesLeft = attempt < MAX_RETRIES;

        if (isRetryable && hasRetriesLeft) {
          const delayMs = 1000 * Math.pow(2, attempt);
          console.warn(
            `[orchestrator] LLM 503 (intento ${attempt + 1}/${MAX_RETRIES + 1}). ` +
              `Reintentando en ${delayMs}ms...`
          );
          await new Promise((r) => setTimeout(r, delayMs));
          continue;
        }

        console.error(
          `[orchestrator] LLM call failed (step ${step}):`,
          err?.message || err,
          err?.stack || ""
        );
        throw err;
      }
    }

    const stepMs = Date.now() - t1;
    timing?.mark("orchestrator.llm", {
      step,
      phase: isLast ? "l2" : "l1",
      duration_ms: stepMs,
      tool_calls: response.toolCalls?.length || 0,
      content_len: (response.content || "").length,
    });

    console.log(
      `[orchestrator] step=${step} isLast=${isLast} ms=${stepMs} | ` +
        `tool_calls=${response.toolCalls?.length || 0} | ` +
        `content_len=${(response.content || "").length} | ` +
        `content_preview=${JSON.stringify((response.content || "").slice(0, 100))}`
    );

    if (!response.toolCalls || response.toolCalls.length === 0) {
      dbg(`step ${step}: sin tool_calls → salida`);

      await maybeFetchFeaturesForStyle(ctx, text);

      return await finish(response.content, ctx, messages, text, timing);
    }

    messages.push({
      role: "assistant",
      content: response.content || "",
      tool_calls: response.toolCalls.map((tc) => {
        const mapped = {
          id: tc.id,
          type: "function",
          function: { name: tc.name, arguments: JSON.stringify(tc.arguments) },
        };
        if (tc.extra_content) {
          mapped.extra_content = tc.extra_content;
        }
        return mapped;
      }),
    });

    const toolsStarted = Date.now();
    const toolResults = await Promise.all(
      response.toolCalls.map(async (tc) => {
        const toolStarted = Date.now();
        const out = await runTool(tc.name, tc.arguments);
        timing?.mark("orchestrator.tool", {
          name: tc.name,
          duration_ms: Date.now() - toolStarted,
          ok: out.ok,
        });
        return { tc, out };
      })
    );
    timing?.mark("orchestrator.tools", {
      duration_ms: Date.now() - toolsStarted,
      count: response.toolCalls.length,
    });

    for (const { tc, out } of toolResults) {
      ctx.trace.push({ tool: tc.name, args: tc.arguments, ok: out.ok });

      if (tc.name === "search_documents") {
        ctx.documentSearch.attempted = true;
        if (out.ok && Array.isArray(out.result?.passages)) {
          ctx.documentPassages.push(...out.result.passages);
          ctx.documentSearch.found += out.result.passages.length;
        }
        ctx.documentSearch.reason = out.ok
          ? out.result?.reason || null
          : "fuente_no_disponible";
      }

      if (tc.name === "aggregate_by_admin" && out.ok) {
        const lid = tc.arguments?.layer_id;
        if (typeof lid === "string" && lid.length > 0) {
          ctx.lastAggregateLayerId = lid;
          dbg(`ctx.lastAggregateLayerId = ${lid}`);
        }
      }
      if (tc.name === "aggregate_layer" && out.ok) {
        const lid = tc.arguments?.layer_id;
        const gb = tc.arguments?.group_by;
        if (typeof lid === "string" && lid.length > 0) {
          ctx.lastAggregateLayerId = lid;
          dbg(`ctx.lastAggregateLayerId = ${lid}`);
        }
        if (typeof gb === "string" && gb.length > 0) {
          ctx.lastAggregateGroupBy = gb;
          dbg(`ctx.lastAggregateGroupBy = ${gb}`);
        }
      }
      if (tc.name === "aggregate_by_admin_and_column" && out.ok) {
        const lid = tc.arguments?.layer_id;
        if (typeof lid === "string" && lid.length > 0) {
          ctx.lastAggregateLayerId = lid;
          dbg(`ctx.lastAggregateLayerId = ${lid}`);
        }
      }
      if (tc.name === "query_layer" && out.ok) {
        const lid = tc.arguments?.layer_id;
        if (typeof lid === "string" && lid.length > 0) {
          ctx.lastQueryLayerId = lid;
          dbg(`ctx.lastQueryLayerId = ${lid}`);
        }
      }
      if (tc.name === "get_layer_features" && out.ok) {
        const cb = tc.arguments?.color_by;
        if (typeof cb === "string" && cb.length > 0) {
          ctx.lastColorBy = cb;
          dbg(`ctx.lastColorBy = ${cb}`);
        }
      }
    }

    for (const { tc, out } of toolResults) {
      const compacted = compact(tc.name, out, ctx);
      dbg(
        `tool ${tc.name} → ${out.ok ? "ok" : "ERROR: " + out.error} | ` +
          `compactado: ${JSON.stringify(compacted).slice(0, 200)}`
      );
      messages.push({
        role: "tool",
        tool_call_id: tc.id,
        name: tc.name,
        content: JSON.stringify(compacted),
      });
    }
  }
}

async function finish(reply, ctx, messages, userText = "", timing = null) {
  const finishStarted = Date.now();
  const { layers: geojsonLayers, truncated } = await buildGeojsonLayersFromCtx(ctx, userText);

  // Paquete de evidencia.
  let citations = [];
  let coverageWarnings = [];
  try {
    const catalog = await getCatalog();
    const evidence = await buildEvidence(ctx, userText, catalog);
    citations = evidence.citations;
    coverageWarnings = evidence.coverageWarnings;
  } catch (err) {
    // Fail-open: sin evidencia, seguimos.
  }

  // Unir avisos en notice.
  const notices = [];
  if (truncated) {
    notices.push(`Mostrando ${truncated.shown} de ${truncated.total} resultados en el mapa.`);
  }
  for (const w of coverageWarnings) {
    notices.push(w);
  }
  if (ctx.documentSearch?.attempted && ctx.documentSearch.found === 0) {
    notices.push(
      ctx.documentSearch.reason === "fuente_no_disponible"
        ? "La fuente documental no está disponible en este momento."
        : "No encontré evidencia documental suficiente para responder esa parte."
    );
  }

  timing?.mark("orchestrator.finish", {
    duration_ms: Date.now() - finishStarted,
  });

  return {
    reply: formatReply(reply) || "Sin respuesta.",
    charts: buildChartsFromHistory(messages),
    geojson: geojsonLayers.length > 0 ? geojsonLayers[0].geojson : null,
    geojson_meta: geojsonLayers.length > 0
      ? {
          layer_id: geojsonLayers[0].layer_id || null,
          layer_ids: geojsonLayers.map((l) => l.layer_id).filter(Boolean),
          feature_count: geojsonLayers.reduce(
            (acc, l) => acc + (l.geojson?.features?.length || 0),
            0
          ),
          style_hint: geojsonLayers[0].style_hint || null,
          truncated: truncated ? true : false,
          total: truncated ? truncated.total : null,
          shown: truncated ? truncated.shown : null,
        }
      : null,
    geojson_layers: geojsonLayers,
    notice: notices.length > 0 ? notices.join("\n") : null,
    citations: citations.length > 0 ? citations : null,
    trace: ctx.trace || [],
  };
}

export function _resetSystemPrompt() {
  // No-op: el prompt ahora se genera por pregunta.
}