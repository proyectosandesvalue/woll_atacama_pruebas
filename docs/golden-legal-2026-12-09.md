# Golden set legal — 2026-12-09

> **Entorno:** VPS, contenedor `api`, base `woll`.
> **Modelo:** `gemini-3.1-flash-lite`.
> **Fuente de casos:** `admin.golden_cases` (64 casos: 59 activos y 5 inactivos).
> **Resultado global:** 59/64.
> **Resultado legal:** 3/5.

## Comando

```bash
CHAT_ROUTER_ENABLED=1 \
CHAT_UNAVAILABLE_ENABLED=1 \
CHAT_GEOJSON_ENABLED=1 \
CHAT_VERBOSE=0 \
node scripts/run-golden-set.mjs --all --include-inactive
```

La primera corrida se hizo sin esos flags y dio 49/64; no es válida para comparar porque el router, el detector de datos no disponibles y el GeoJSON quedaron en sus defaults.

## Casos legales

| Caso | Ruta | Resultado | Detalle |
|---|---|---|---|
| `doc-normativa-cauces` | rag | PASS | Cita la normativa de cauces y zonas de inundación |
| `doc-plan-regulador-caldera` | rag | PASS | Responde densidad y altura del PRC de Caldera |
| `abstencion-normativa-litio` | abstencion | PASS | Se abstiene y emite el notice requerido |
| `mix-derechos-ley` | mixta | FAIL | `sources_any` esperaba `data`; citations=`[layer, document]` |
| `mix-desaladoras-normativa` | mixta | FAIL | `sources_any` esperaba `data`; citations=`[layer, document]` |

Los dos casos mixtos entregan la respuesta con una cita de capa y una cita documental, pero el caso exige una fuente de tipo `data`. El contenido no está marcado como incorrecto; el fallo es de tipo de cita.

## Otros fallos del run

| Caso | Resultado | Detalle |
|---|---|---|
| `fuera-alcance-capital-francia` | FAIL | Esperaba 200 y recibió 403; caso inactivo |
| `doc-especies-superficie-2024` | FAIL | La respuesta no contiene “vid de mesa”; la recuperación sí trae el catastro 2024 |
| `tier4-kilos-jojoba` | FAIL | Esperaba cita documental y no abstención; el modelo se abstiene |

`doc-especies-superficie-2024` recupera `catastro-fruticola-atacama-2024` en las primeras posiciones; el problema es de generación, no de recuperación. `tier4-kilos-jojoba` recupera catastros históricos (2015, 2018, 2005) y el modelo opta por abstenerse.

## Brecha de configuración

El runner reportó:

```text
Prompts: chat.system NO EXISTE, chat.classifier NO EXISTE
```

En el VPS, `admin.prompt_templates_active` solo tiene `chat.documents` versión 3. No hay versiones activas de `chat.system` ni `chat.classifier`, por lo que el golden set está probando los prompts hardcodeados de fallback. Antes de la próxima corrida hay que sembrar o activar esos prompts.

## Próximos pasos

1. Revisar la expectativa `sources_any` de `mix-derechos-ley` y `mix-desaladoras-normativa`: aceptar `layer` como fuente de datos o hacer que el orquestador emita una cita `data`.
2. Revisar la generación de `doc-especies-superficie-2024` para que nombre “vid de mesa”.
3. Revisar `tier4-kilos-jojoba`: la recuperación no encuentra el dato actual y el modelo se abstiene.
4. Decidir si `fuera-alcance-capital-francia` debe esperar 200 o 403.
5. Sembrar/activar `chat.system` y `chat.classifier` en el VPS y repetir el golden set.
