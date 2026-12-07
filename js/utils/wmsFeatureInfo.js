/**
 * GetFeatureInfo para capas WMS de Copernicus.
 *
 * Al hacer clic en el mapa:
 *   1. Busca capas WMS visibles con `wmsFeatureInfo` en su configuración.
 *   2. Consulta `GetFeatureInfo` para obtener la escena visible (fecha,
 *      nubosidad, ID) y luego pide el valor numérico a
 *      `/api/wms-pixel-value`, que usa Statistical API sobre un buffer de
 *      10 m. Así el número corresponde a la fecha de la imagen mostrada.
 *   3. Muestra el valor numérico, sus estadísticas y los metadatos de la
 *      escena en `#sidebarInfo`.
 *
 * El WMS visual devuelve RGB (`out1/out2/out3`), no el índice. Por eso el
 * valor numérico no se deduce del color: se calcula con el evalscript de
 * `server/copernicus/statistics.js`.
 */

import { appState } from "../store/appState.js";
import {
  fetchCopernicusFeatureInfo,
  fetchWmsPixelValue,
} from "./externalServices.js";
import { escapeHtml } from "./helpers.js";
import { createContextLogger } from "./logger.js";

const log = createContextLogger("WmsFeatureInfo");

let activeController = null;

function getDisplayName(config, fallback) {
  return config?.wmsFeatureInfo?.title || config?.nombrePersonalizado || fallback;
}

function getVisibleCopernicusLayers(map) {
  const layers = [];

  for (const [name, layer] of appState.layers.byName.entries()) {
    if (!layer?._isWMS) continue;
    if (!map.hasLayer(layer)) continue;

    const config = layer._configCapa;
    if (!config?.wmsFeatureInfo) continue;
    if (!String(config.servicio || "").startsWith("copernicus_")) continue;

    layers.push({ name, layer, config });
  }

  return layers;
}

function getMaxcc(layer) {
  const query = layer?._url?.split("?")[1];
  if (!query) return null;
  return new URLSearchParams(query).get("MAXCC");
}

function formatValue(value, config, { integer = false } = {}) {
  const number = Number(value);
  if (!Number.isFinite(number)) return escapeHtml(String(value ?? "—"));
  if (integer) return escapeHtml(String(Math.round(number)));
  const configured = config?.wmsFeatureInfo?.decimals;
  const decimals = Number.isInteger(configured) ? configured : 3;
  return escapeHtml(String(Number(number.toFixed(decimals))));
}

function showInfo(title, html) {
  const sidebar = document.getElementById("sidebarInfo");
  const titleEl = document.getElementById("sidebarInfoTitle");
  const content = document.getElementById("sidebarInfoContent");
  if (!sidebar || !titleEl || !content) return;

  titleEl.innerHTML = `
    <span class="material-symbols-outlined" style="font-size: 18px;">satellite_alt</span>
    ${escapeHtml(title)}
  `;
  content.innerHTML = html;
  sidebar.classList.add("active");
}

function buildRangeBar(legend) {
  if (!legend || legend.type !== "gradient" || !Array.isArray(legend.stops)) return "";

  const values = legend.stops
    .map((stop) => Number(stop.value))
    .filter((value) => Number.isFinite(value));
  if (values.length === 0) return "";

  const min = Number.isFinite(legend.min) ? legend.min : Math.min(...values);
  const max = Number.isFinite(legend.max) ? legend.max : Math.max(...values);
  const span = max - min || 1;
  const background = legend.stops
    .map((stop) => {
      const pct = Math.min(100, Math.max(0, ((Number(stop.value) - min) / span) * 100));
      return `${stop.color} ${pct}%`;
    })
    .join(", ");

  const labels = Array.isArray(legend.labels)
    ? legend.labels
        .map((label) => `<span>${escapeHtml(String(label))}</span>`)
        .join("")
    : "";

  return `
    <div class="legend-gradient-bar" style="background: linear-gradient(to right, ${background}); margin-top: 8px;"></div>
    ${labels ? `<div class="legend-gradient-labels">${labels}</div>` : ""}
  `;
}

function hasNumericValue(numeric) {
  return (
    numeric !== null &&
    numeric !== undefined &&
    numeric.value !== null &&
    numeric.value !== undefined &&
    numeric.value !== "" &&
    Number.isFinite(Number(numeric.value))
  );
}

export function renderFeature(name, config, feature, { showHeader, numeric = null } = {}) {
  const props = feature?.properties || {};
  const displayName = getDisplayName(config, name);
  const description = config?.wmsFeatureInfo?.description || "";
  const hasNumeric = hasNumericValue(numeric);

  if (!hasNumeric) {
    const reason =
      numeric?.message ||
      "No hay valor numérico para este indicador en el punto y la fecha seleccionados.";
    return renderError(name, config, reason, { showHeader });
  }

  const range = numeric.range || config?.wmsFeatureInfo?.range;
  const rangeHtml = range?.text
    ? `
      <div style="background: var(--bg-surface-2); padding: 10px 12px; border-radius: 8px; margin-bottom: 14px;">
        ${
          Number.isFinite(range.min) && Number.isFinite(range.max)
            ? `<div style="font-size: 0.7rem; text-transform: uppercase; color: var(--text-tertiary); font-weight: 700; letter-spacing: 0.05em; margin-bottom: 4px;">Rango: ${range.min} a ${range.max}</div>`
            : ""
        }
        <p style="margin: 0; font-size: 0.78rem; color: var(--text-secondary); line-height: 1.5;">${escapeHtml(range.text)}</p>
        ${buildRangeBar(config?.wmsLegend)}
      </div>
    `
    : "";

  const headerHtml = showHeader
    ? `
      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
        <span class="material-symbols-outlined" style="font-size: 18px; color: var(--color-brand-text);">satellite_alt</span>
        <strong style="font-size: 0.95rem;">${escapeHtml(displayName)}</strong>
      </div>
    `
    : "";

  const descriptionHtml = description
    ? `<p style="margin: 0 0 14px; font-size: 0.82rem; color: var(--text-secondary); line-height: 1.55;">${escapeHtml(description)}</p>`
    : "";

  const valueHtml = `
    <div style="background: var(--bg-surface-2); padding: 14px 16px; border-radius: 8px; border-left: 4px solid var(--color-brand-text); margin-bottom: 14px;">
      <span style="display: block; font-size: 0.7rem; text-transform: uppercase; color: var(--text-tertiary); font-weight: 700; letter-spacing: 0.05em; margin-bottom: 2px;">
        ${escapeHtml(numeric.indicator || "Valor del indicador")}
      </span>
      <span style="font-size: 1.7rem; font-weight: 800; color: var(--color-brand-text);">
        ${formatValue(numeric.value, config)}
      </span>
      <span style="font-size: 0.8rem; color: var(--text-secondary); margin-left: 4px;">
        ${numeric.unit && numeric.unit !== "índice" ? escapeHtml(numeric.unit) : ""}
      </span>
      <div style="margin-top: 4px; font-size: 0.72rem; color: var(--text-tertiary);">
        Media del buffer de ${escapeHtml(String(numeric.buffer_m ?? 10))} m
        ${numeric.sampleCount ? `· ${escapeHtml(String(numeric.sampleCount))} píxeles` : ""}
      </div>
    </div>
  `;

  const statsRows = [
    ["Mínimo", numeric.min, false],
    ["Máximo", numeric.max, false],
    ["Desviación", numeric.stDev, false],
    ["Píxeles válidos", numeric.sampleCount, true],
  ]
    .filter(([, value]) => value !== null && value !== undefined)
    .map(
      ([label, value, integer]) => `
        <tr>
          <td style="padding: 3px 0; color: var(--text-secondary);">${escapeHtml(label)}</td>
          <td style="padding: 3px 0; text-align: right; font-variant-numeric: tabular-nums;">${formatValue(value, config, { integer })}</td>
        </tr>
      `
    )
    .join("");

  const statsHtml = statsRows
    ? `
      <div style="font-size: 0.7rem; text-transform: uppercase; color: var(--text-tertiary); font-weight: 700; letter-spacing: 0.05em; margin-bottom: 4px;">
        Estadísticas del buffer
      </div>
      <table style="width: 100%; font-size: 0.8rem; border-collapse: collapse; margin-bottom: 14px;">${statsRows}</table>
    `
    : "";

  const date = numeric.date || props.date || "—";
  const time = props.time ? ` · ${escapeHtml(String(props.time))}` : "";
  const hasScene = Boolean(props.id || props.date || props.time);
  const sceneHtml = hasScene
    ? `
      <div style="font-size: 0.78rem; color: var(--text-secondary); line-height: 1.5; border-top: 1px solid var(--border-subtle); padding-top: 8px;">
        <div style="font-size: 0.7rem; text-transform: uppercase; color: var(--text-tertiary); font-weight: 700; letter-spacing: 0.05em; margin-bottom: 4px;">Escena</div>
        <div><strong>Fecha:</strong> ${escapeHtml(String(date))}${time}</div>
        <div><strong>Nubosidad:</strong> ${escapeHtml(String(props.cloudCoverPercentage ?? "—"))}${props.cloudCoverPercentage !== undefined && props.cloudCoverPercentage !== null ? "%" : ""}</div>
        <div style="word-break: break-all;"><strong>Escena:</strong> ${props.id ? escapeHtml(String(props.id)) : "—"}</div>
      </div>
    `
    : `
      <div style="font-size: 0.78rem; color: var(--text-secondary); line-height: 1.5; border-top: 1px solid var(--border-subtle); padding-top: 8px;">
        <div><strong>Fecha del dato:</strong> ${escapeHtml(String(date))}</div>
      </div>
    `;
  const note = numeric.note
    ? `<p style="margin: 10px 0 0; font-size: 0.72rem; color: var(--text-tertiary); line-height: 1.4;">${escapeHtml(numeric.note)}</p>`
    : "";

  return `
    <div class="custom-popup" style="padding: 0;">
      ${headerHtml}
      ${descriptionHtml}
      ${rangeHtml}
      ${valueHtml}
      ${statsHtml}
      ${sceneHtml}
      ${note}
    </div>
  `;
}

function renderError(name, config, message, { showHeader }) {
  const displayName = getDisplayName(config, name);
  return `
    <div class="custom-popup" style="padding: 0;">
      ${
        showHeader
          ? `<div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
              <span class="material-symbols-outlined" style="font-size: 18px; color: var(--color-brand-text);">satellite_alt</span>
              <strong style="font-size: 0.95rem;">${escapeHtml(displayName)}</strong>
            </div>`
          : ""
      }
      <p style="margin: 0; font-size: 0.8rem; color: var(--text-tertiary);">${escapeHtml(message)}</p>
    </div>
  `;
}

async function handleMapClick(map, event) {
  if (activeController) {
    activeController.abort();
    activeController = null;
  }

  const layers = getVisibleCopernicusLayers(map);
  if (layers.length === 0) return;

  const singleLayer = layers.length === 1;
  const panelTitle = singleLayer
    ? getDisplayName(layers[0].config, layers[0].name)
    : "Información del píxel";

  activeController = new AbortController();
  const { signal } = activeController;

  showInfo(
    panelTitle,
    `<p class="text-muted small" style="margin: 0;">Calculando el valor del indicador para ${layers.length} capa(s)…</p>`
  );

  const size = map.getSize();
  const bounds = map.getBounds();

  const tasks = layers.map(async ({ name, layer, config }) => {
    const crs = layer._crs || map.options.crs;
    const sw = crs.project(bounds.getSouthWest());
    const ne = crs.project(bounds.getNorthEast());
    const point = crs.project(event.latlng);

    // BBOX de un píxel de pantalla alrededor del clic. Es más rápido y
    // estable que pedir la imagen completa del viewport.
    const pixelX = Math.abs(ne.x - sw.x) / Math.max(1, size.x);
    const pixelY = Math.abs(ne.y - sw.y) / Math.max(1, size.y);
    const halfX = Math.max(pixelX / 2, 1e-6);
    const halfY = Math.max(pixelY / 2, 1e-6);
    const bbox = [
      point.x - halfX,
      point.y - halfY,
      point.x + halfX,
      point.y + halfY,
    ].join(",");

    const selectedTime = layer.wmsParams.TIME || config.wmsTime || "";
    const selectedDate = selectedTime
      ? String(selectedTime).split("/")[0].slice(0, 10)
      : null;
    const layerId = layer._layerName || config.layerId || name;

    // GetFeatureInfo es rápido y entrega la fecha de la escena que el WMS
    // está mostrando. Si el usuario no eligió fecha, usamos esa fecha para
    // que el valor numérico corresponda a la imagen visible.
    let feature = null;
    let featureError = null;
    try {
      const data = await fetchCopernicusFeatureInfo({
        layer: layer.wmsParams.layers,
        bbox,
        width: 1,
        height: 1,
        i: 0,
        j: 0,
        time: layer.wmsParams.TIME || null,
        crs: layer.wmsParams.crs || crs.code || "EPSG:3857",
        maxcc: getMaxcc(layer) ?? config.wmsMaxcc ?? 30,
        signal,
      });
      feature = data?.data?.features?.[0] || null;
    } catch (err) {
      featureError = err;
    }

    const sceneDate = feature?.properties?.date
      ? String(feature.properties.date).slice(0, 10)
      : null;
    const numericDate = selectedDate || sceneDate || null;

    let numeric = null;
    let numericError = null;
    try {
      numeric = await fetchWmsPixelValue({
        layerId,
        lat: event.latlng.lat,
        lon: event.latlng.lng,
        date: numericDate,
        bufferM: 10,
        signal,
      });
    } catch (err) {
      numericError = err;
    }

    return {
      name,
      config,
      feature,
      numeric,
      featureError,
      numericError,
    };
  });

  let results;
  try {
    results = await Promise.allSettled(tasks);
  } catch (err) {
    if (err?.name === "AbortError") return;
    log.warn("Error consultando GetFeatureInfo:", err?.message || "desconocido");
    showInfo(
      panelTitle,
      `<p class="text-muted small" style="margin: 0;">No se pudo consultar la información del píxel.</p>`
    );
    return;
  }

  if (signal.aborted) return;

  const sections = results
    .map((result, index) => {
      const layerInfo = layers[index] || {};
      const config = layerInfo.config;
      const name = layerInfo.name || "Capa";
      const showHeader = !singleLayer;

      if (result.status === "rejected") {
        if (result.reason?.name === "AbortError") return "";
        return renderError(
          name,
          config,
          "No se pudo obtener información de esta capa.",
          { showHeader }
        );
      }

      const { feature, numeric, numericError } = result.value || {};
      const hasNumeric = hasNumericValue(numeric);

      if (hasNumeric) {
        // El valor numérico es el dato principal; la escena (fecha,
        // nubosidad, id) es contexto opcional de GetFeatureInfo.
        return renderFeature(name, config, feature || {}, {
          showHeader,
          numeric,
        });
      }

      if (numeric && numeric.message) {
        return renderFeature(name, config, feature || {}, {
          showHeader,
          numeric,
        });
      }

      if (numericError) {
        if (numericError.name === "AbortError") return "";
        log.warn("Sin valor numérico del píxel:", numericError.message || numericError);
        return renderError(
          name,
          config,
          numericError.message ||
            "No se pudo calcular el valor numérico del indicador.",
          { showHeader }
        );
      }

      if (!feature) {
        return renderError(
          name,
          config,
          "Sin datos en este píxel para el área y fecha consultadas.",
          { showHeader }
        );
      }

      return renderFeature(name, config, feature, { showHeader, numeric });
    })
    .filter(Boolean);

  if (sections.length === 0) {
    showInfo(
      panelTitle,
      `<p class="text-muted small" style="margin: 0;">Sin datos en este píxel.</p>`
    );
    return;
  }

  showInfo(
    panelTitle,
    sections.join('<hr style="border: 0; border-top: 1px solid var(--border-subtle); margin: 14px 0;">')
  );
}

/**
 * Registra el handler de clic para GetFeatureInfo.
 *
 * Debe llamarse después de `initSidebarUI(map)` para que el cierre del
 * sidebar por clic no pise la apertura con la información del píxel.
 *
 * @param {L.Map} map
 */
export function initWmsFeatureInfo(map) {
  if (!map) return;
  map.on("click", (event) => {
    void handleMapClick(map, event);
  });
}
