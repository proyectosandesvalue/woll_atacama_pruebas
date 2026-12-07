import test from "node:test";
import assert from "node:assert/strict";

import { renderFeature } from "../../js/utils/wmsFeatureInfo.js";

const CONFIG = {
  nombrePersonalizado: "NDVI (Sentinel-2)",
  wmsFeatureInfo: {
    title: "NDVI (Sentinel-2)",
    description: "Índice de vegetación.",
    range: { min: -1, max: 1, text: "Valores altos indican vegetación." },
  },
  wmsLegend: {
    type: "gradient",
    min: -1,
    max: 1,
    stops: [
      { value: -1, color: "#8c6d4a" },
      { value: 1, color: "#2e7d32" },
    ],
  },
};

const FEATURE = {
  properties: {
    date: "2025-01-15",
    cloudCoverPercentage: 12,
    id: "S2A_MSIL2A_20250115T000000",
  },
};

test("el panel muestra el valor numérico y no los componentes RGB", () => {
  const html = renderFeature(
    "copernicus_ndvi",
    CONFIG,
    FEATURE,
    {
      showHeader: false,
      numeric: {
        indicator: "NDVI",
        value: 0.4234,
        unit: "índice",
        date: "2025-01-15",
        buffer_m: 10,
        sampleCount: 4,
        min: 0.39,
        max: 0.45,
        stDev: 0.02,
        note: "Media del indicador en un área de 20 × 20 m; no es el color de la imagen.",
      },
    }
  );

  assert.match(html, /NDVI/);
  assert.match(html, /0\.423/);
  assert.match(html, /Media del buffer de 10 m/);
  assert.match(html, /Mínimo/);
  assert.match(html, /Máximo/);
  assert.match(html, /Desviación/);
  assert.match(html, /Píxeles válidos/);
  assert.match(html, /S2A_MSIL2A_20250115T000000/);
  assert.doesNotMatch(html, /out1|out2|out3/i);
  assert.doesNotMatch(html, /Componentes del color|Color del píxel/i);
});

test("el panel informa cuando no hay valor numérico", () => {
  const html = renderFeature(
    "copernicus_ndvi",
    CONFIG,
    FEATURE,
    {
      showHeader: false,
      numeric: {
        value: null,
        message: "Sin dato numérico para el punto y la fecha solicitadas.",
      },
    }
  );

  assert.match(html, /Sin dato numérico/);
  assert.doesNotMatch(html, /out1|Color del píxel/i);
});
