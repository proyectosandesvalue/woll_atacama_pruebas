# ARCHITECTURE.md — Arquitectura actual

> Descripción del sistema actual. Se actualiza cuando cambia algo estructural.
> Última revisión: 2026-11-10.

---

## 1. Vista general
┌─────────────────────────────────────────────────────────────┐
│ Usuario (navegador) │
│ - Visor Leaflet │
│ - Chat IA │
└─────────────────────────┬───────────────────────────────────┘
│ HTTPS
▼
┌─────────────────────────────────────────────────────────────┐
│ Vercel (hosting + Functions) │
│ - Archivos estáticos (index.html, js/, css/, geojson/) │
│ - /api/chat (Vercel Function) │
└──────┬────────────────────────────────────────┬─────────────┘
│ REST │ HTTPS
▼ ▼
┌──────────────────────┐ ┌──────────────────────┐
│ Supabase (PostGIS) │ │ Vertex AI │
│ - Tablas public.* │ │ (Google Cloud) │
│ - Schema chat.* │ │ - Gemini 3.1 │
│ - Schema admin.* │ │ Flash-Lite │
│ - RPCs tipadas │ │ - Tool calling │
└──────────────────────┘ └──────────────────────┘


---

## 2. Ambientes

> **Decisión 2026-11-10 (ADR 005):** la producción final es un **VPS propio**
> (Node persistente + PostgreSQL/PostGIS/pgvector + Nginx/Caddy + proxy
> persistente). **Vercel + Supabase son solo demo/staging**: Supabase llegó a
> su límite de almacenamiento y Vercel Hobby no alcanza para producción.

### 2.1. Producción final (VPS) — objetivo del Sprint 26

- **API:** Node persistente (`server/index.js`, `node:http`), sin framework.
- **Base de datos:** PostgreSQL + PostGIS + pgvector en el VPS; driver
  `pg.Pool` (`server/db/drivers/postgres.js`).
- **Borde:** Nginx 1.27 con TLS, HTTP/2, compresión, estáticos/GeoJSON, caché
  de `/api/proxy` y `limit_req`.
- **Proxy:** persistente, con caché en disco (Nginx) y caché en memoria
  (handler), reutilización de conexiones para Copernicus/tiles.
- **Operación:** backups diarios cifrados con `pg_dump`, checksum y copia
  externa (`scripts/backup-postgres.sh`, timer systemd 03:00 UTC); simulacro de
  restauración con `scripts/restore-drill.sh` (RTO 94 s local). Las ingestas
  corren con timers systemd (`woll-ingest-*`) sobre el contenedor `ingest`, con
  `flock` y logs en journald; ya no dependen de GitHub Actions.
- **Estado:** 26-C/B/A/D cerrados; 26-E con tooling listo (falta el dump real
  de Supabase); pendientes staging, backups, hardening y corte (26-F a 26-I).
  Ver `docs/DECISIONS/005-plataforma-hosting-vps.md` y `010-borde-nginx.md`.

### 2.2. Demo/staging actual (Vercel + Supabase)

- **Repo:** `proyectosandesvalue/woll_atacama_pruebas`
- **Vercel:** proyecto `woll_atacama_pruebas` (plan Hobby; solo demo)
- **Supabase:** proyecto de pruebas; ~913 MB, en el límite del plan
- **URL:** `https://wollatacamapruebas.vercel.app`

Limitaciones de esta etapa:

- Rate limit, caché y semáforo LLM **por instancia** (serverless).
- Cold starts y `maxDuration` efectivo menor que el configurado.
- El proxy de Copernicus ejecuta una Function por tile.
- Supabase REST/PostgREST, sin pool TCP propio.
- CDN de Vercel útil para la demo, no parte de la arquitectura final.

### 2.3. Local (dev)

- **Entorno de referencia (desde 26-C):** Docker/Podman + `docker-compose.yml` +
  `docker-compose.dev.yml`; PostgreSQL 17 + PostGIS + pgvector en
  `127.0.0.1:5432`.
- **Variables:** `.env.local` con `DB_DRIVER=postgres`, `DATABASE_URL` (rol
  `woll_api`), `DATABASE_ADMIN_URL` (migraciones) y `WOLL_*_PASSWORD`.
- **Migraciones:** `npm run migrate` / `npm run migrate:status`
  (`scripts/migrate.mjs`).
- **Stack completo:** `npm run stack:up` levanta PostgreSQL, API y Nginx; el
  visor queda en `http://localhost:8080` y la API en `http://localhost:3000`.
- **TLS local:** el compose de desarrollo usa HTTP; el de producción usa
  `woll.conf` con certificados de certbot.
- **Demo legacy:** `npx vercel dev` + `.env.staging` + Supabase, congelada
  (ADR 005). Se mantiene hasta cerrar el Sprint 26.
- **Vertex AI:** requiere `gcloud auth application-default login` (ADC local) o `GOOGLE_APPLICATION_CREDENTIALS_JSON` (Service Account).

**Reglas:**

- **Vercel + Supabase no son producción**: son demo/staging para el cliente.
- La producción final usa el VPS y PostgreSQL propio; el corte se define en el Sprint 26.
- Los secretos **nunca** están en código.
- No agregar infraestructura específica de Vercel/Supabase que no sea portable al VPS sin ADR.

---

## 3. Stack

### Frontend

- **Leaflet 1.9.4** — mapas.
- **Leaflet.glify** — WebGL para polígonos pesados.
- **Leaflet.markerCluster** — clustering.
- **WebGL Heatmap** — heatmaps.
- **`js/utils/geoUtils.js`** — `getBbox()` para zoom a features (reemplaza Turf.js).
- **DOMPurify 3.0.3** — sanitización XSS.
- **Chart.js 4.4.0** — gráficos del chat.
- **Vanilla JS ES Modules** — sin framework.
- **CSS custom properties** — theming.

#### Seguridad del frontend (Sprint 28)

- **Assets vendorizados:** Leaflet 1.9.4, markercluster 1.5.3, flatpickr
  4.6.13, DOMPurify 3.0.3 y Chart.js 4.4.0 viven en `js/lib/`; Montserrat,
  Open Sans, Space Grotesk y Material Symbols en `css/fonts/`. `index.html`,
  `help.html` y `admin.html` no cargan CDN. Actualizar una versión exige
  reemplazar el archivo y probar el visor, el panel y la ayuda.
- **CSP:** definida en `deploy/nginx/woll.conf` y `woll.dev.conf`; sin
  `unsafe-eval` ni `unsafe-inline` en `script-src`, y sin dominios CDN.
  `style-src` conserva `'unsafe-inline'` por los estilos de Leaflet/glify;
  `font-src 'self' data:`.
- **Sin handlers inline:** `help.html` usa `data-target` y listeners en
  `js/ui/help.js`.
- **XSS:** todo dato de API/GeoJSON se escapa con `escapeHtml` antes de
  `innerHTML` (estaciones, gráficos, tabla server-side, ARClim, popups/WMS).
- **Dependencias:** `npm audit` en 0; CI ejecuta
  `npm audit --omit=dev --audit-level=high`.
- **Pendiente:** capa base con licencia (28-C), ZAP y `security.txt` (28-E, VPS).

#### Privacidad y retención (Sprint 32)

- **Páginas públicas:** `terminos.html`, `privacidad.html` y `fuentes.html`,
  con `css/legal.css` local. Se enlazan desde `geodatos.html`, el diálogo de
  bienvenida del visor y la ayuda.
- **Aviso del proveedor:** `GET /api/chat/info` (router Node y adapter Vercel)
  deriva una etiqueta desde `LLM_PROVIDER`/`LLM_BASE_URL` y devuelve el modelo.
  Nunca expone claves ni la URL base. El modal `#chatInfoModal` la muestra al
  abrir “Información” y enlaza a privacidad.
- **Conversación:** no se persiste en la base; vive en el navegador.
- **Retención:** `admin.unanswered_questions` 365 días desde `last_seen_at`;
  `admin.audit_log` 730 días. La RPC `admin_purge_retention()` (migración 064)
  y `npm run retention:run -- --dry-run` aplican la política descrita en
  `docs/RETENTION.md`. Los logs de contenedor rotan a 10 MB × 5 y los backups
  se conservan 14 días (26-G).
- **ADR:** `docs/DECISIONS/011-aviso-proveedor-llm.md`.

#### Capas satelitales Copernicus

- **Servicios:** `js/config/wms_services.js` usa el factory `copernicus()` y apunta a `/api/proxy?source=copernicus-wms`; tiles de 512, `maxNativeZoom: 16`, `keepBuffer: 1`, `updateWhenIdle` y `updateWhenZooming: false`.
- **Fichas:** `js/config/copernicusLayer.js` centraliza fecha, nubosidad, bandas RGB, nota y `wmsHistoryStart`. Cada dimensión declara sus capas en `js/config/{agricultura,clima,agua,mineria}.js`.
- **Fechas:** `js/utils/copernicusDateSelector.js` consulta WFS por mes (y vecinos), cachea 5 minutos, marca los días con imágenes en azul y aplica `TIME` al WMS. El archivo llega hasta 2017-01-01.
- **Píxel:** al hacer clic, `js/utils/wmsFeatureInfo.js` usa `layer.wmsParams.TIME` para fijar la fecha y pide el valor numérico a `GET /api/wms-pixel-value` (Statistical API sobre un buffer de 10 m). El WMS `GetFeatureInfo` solo aporta escena, fecha y nubosidad; no se muestran los componentes RGB.
- **Leyendas:** `js/utils/legendUtils.js` renderiza `gradient`, `note` e `items`.
- **Local:** `scripts/dev-proxy.mjs` + `js/config/proxy.js`; producción usa `/api/proxy` relativo.

### Backend (demo/staging: Vercel Functions; final: Node en VPS)

- **Node.js** (runtime de Vercel en demo; Node 22 LTS en el VPS).
- **Servidor persistente (26-A):** `server/index.js` + `server/app.js` con
  router, CORS, body limit, `/healthz`/`/readyz` y cierre ordenado.
- **Borde (26-D):** Nginx sirve estáticos/GeoJSON, proxya `/api/*` y cachea
  `/api/proxy`; solo Nginx publica puertos en producción.
- **fetch** nativo (Node 18+).
- **Dependencias de runtime acotadas**: `pg` (driver PostgreSQL), `@google-cloud/vertexai` y `google-auth-library` (Vertex AI), `csv-parser` (ingesta), `mmdb-lib` (GeoIP local de analítica). El parseo de PDF (`pdfjs-dist`) es **devDependency** y solo lo usa la CLI de ingesta, nunca `api/`.

### Base de datos (demo/staging: Supabase; final: PostgreSQL/PostGIS/pgvector en VPS)

- **Supabase** (PostgreSQL + PostGIS) en demo/staging; **PostgreSQL 17 +
  PostGIS 3.7 + pgvector 0.8.7** en el VPS (imagen
  `docker/postgres/Dockerfile`, Sprint 26-C).
- **RPCs tipadas** (`chat.*` + wrappers `public.chat_*`).
- **RLS activo** en todas las tablas del schema `chat`.
- **Supabase:** solo `service_role` ejecuta las RPCs. **VPS:** `woll_api` tiene
  `EXECUTE` sobre las RPCs y `SELECT` sobre las tablas de capas; no tiene
  `BYPASSRLS` ni DDL. `woll_ingest` escribe en `ingest.*`.
- **Driver (26-B):** `server/db/drivers/postgres.js` con `pg.Pool`,
  `statement_timeout`/`query_timeout` y un registro cerrado de 48 RPCs en
  `server/db/rpc-signatures.js` (50 RPCs). `npm run check:rpcs` verifica que existan.
- **Migraciones:** runner `scripts/migrate.mjs` con checksum y
  `db/migrations/000-048`; `000_compat_roles.sql` crea extensiones, roles y
  `search_path`.
- **Schema `admin.*`**: configuración editable (prompts, settings, mensajes, datos no disponibles), snapshots de config, índice de capas, usuarios admin y auditoría. PostgREST no lo expone; se accede por RPCs `SECURITY DEFINER` o por el servidor con el rol `woll_api`.
- **Schema `analytics.*`** (Sprint 51): pageviews y eventos de chat crudos por 90 días, sin IP, cookies ni texto de preguntas. Solo `woll_api`; los agregados se calculan al consultar.

### LLM

- **Vertex AI** (Google Cloud) como proveedor, vía el endpoint OpenAI-compatible.
- **Modelo primario**: `gemini-3.1-flash-lite`.
- **Modelo de fallback**: `gemini-2.5-flash-lite` (configurado en `LLM_FALLBACK_MODEL`).
- **Tool calling** nativo. Gemini 3.1 requiere que los tool calls incluyan `extra_content` (thought_signature); el driver lo propaga.
- **Driver abstraído** (`server/llm/drivers/vertex-openai.js`) → cambiar de modelo es cambiar variables de entorno.
- **Auth**: ADC local (`gcloud auth application-default login`) o Workload Identity Federation (producción en Vercel).

---

## 4. Estructura del backend

> **26-A:** en el VPS, `server/index.js` monta `createApp()` y las rutas de
> `server/routes/`; los adapters `api/*.js` quedan para la demo Vercel y
> delegan en los mismos handlers puros. `/healthz` y `/readyz` verifican la BD.

### 4.1. `api/chat.js` (demo) y `/api/chat` (VPS)

Endpoint del chat. Es un **adapter delgado**: delega toda la lógica a `handleChat()` en `server/handlers/chat.js`.

```js
// api/chat.js
import { handleChat } from "../server/handlers/chat.js";
import { getCountryFromRequest, getIpFromRequest } from "../server/chat/geo-filter.js";

export default async function handler(req, res) {
  // CORS + method check
  const ip = getIpFromRequest(req);
  const country = getCountryFromRequest(req);
  const result = await handleChat(req.body || {}, { ip, country });
  if (result.headers) { /* set headers */ }
  return res.status(result.status).json(result.body);
}

Recibe: { text, history }
Devuelve: { reply, notice?, chart?, charts, geojson?, geojson_meta?, geojson_layers?, citations?, no_disponible? }

`GET /api/chat/info` es el aviso público del proveedor LLM. Devuelve
`{ provider, provider_label, model, external_processing, notice_version }`
con `Cache-Control: public, max-age=300`; no consulta la BD ni el LLM.

4.2. server/handlers/chat.js
Handler puro. Pipeline completo:

Validar input (input-validator).

Rate limit (rate-limiter, en memoria).

Scope filter (scope-filter, regex de bloqueo rápido).

Clasificador unificado (domain-classifier): dominio, intent, pipeline, slots.

Detector de datos no disponibles (unavailable): lee de admin.unavailable_data.

Router determinístico (router): ejecuta pipelines o degrada al orquestador.

Orquestador (orchestrator): si el router no resuelve.

Devuelve { status, body, headers? }.

4.3. server/chat/orchestrator.js
Orquesta el ciclo del chat cuando el router no resuelve. ~234 líneas (después del refactor 25-D).

Construye el system prompt con el catálogo de la BD (PostgreSQL o Supabase; cacheado 5 min).

Loop de tool calling (por defecto 3 iteraciones).

Síntesis forzada si el presupuesto de tiempo se agota.

Detección de chart desde el historial de tool calls.

Presupuesto: ORCHESTRATOR_BUDGET_MS (default 8000ms).

Módulos auxiliares (divididos en el refactor 25-D):

Archivo	Responsabilidad
prompts.js	SYSTEM_PROMPT_BASE, VERBOSE_RULES, NON_VERBOSE_RULES, buildSystemPrompt(). Lee chat.system de BD.
charts.js	buildChartsFromHistory(), extractChartableData(), constructores.
style-hint.js	detectStyleHint() para color_by.
evidence.js	compact(), buildGeojsonLayersFromCtx(), buildEvidence().
post-process.js	shouldFetchFeatures(), maybeFetchFeaturesForStyle().
orchestrator.js	Solo el bucle ReAct + imports.
4.4. server/chat/capabilities/
Router determinístico (40-C):

registry.js: 9 tools atómicas de capas + 4 pipelines declarativos. Las tools nuevas de análisis (`get_layer_metadata`, `compare_layers`, `rank_multicriteria`, `spatial_overlay`, `nearest_distance`), las 4 de WMS/Copernicus (`get_wms_layer_info`, `get_wms_pixel`, `get_wms_available_dates`, `get_wms_statistics`), las 5 de clima (`get_station_weather`, `get_historical_climate`, `get_historical_series`, `list_climate_stations`, `get_arclim_forecast`) y la documental no están en el registro: las invoca el orquestador directamente.

pipelines.js: executePipeline() con Promise.allSettled. Sustituye slots ($layer_id, $filters, $group_by, $color_by). Resuelve aggregate_by_admin vs aggregate_layer según group_by.

Pipelines:

Pipeline	Reemplaza	Pasos
listado_con_mapa	Regla 20	query_layer + get_layer_features en paralelo.
ubicacion_con_distribucion	Reglas 13 y 14	get_layer_features + aggregate_by_admin(comuna).
distribucion_con_elementos	Regla 19	aggregate_by_admin o aggregate_layer según group_by + get_layer_features con color_by.
proximidad_conteo	Proximidad	count_near_layer.
4.5. server/chat/router.js
Recibe { domain, intent, pipeline, slots, confidence } del clasificador. Decide:

Si pipeline es válido, confidence >= umbral y los slots requeridos están → ejecuta el pipeline.

Si no → devuelve null y el handler degrada al orquestador.

Configuración (admin.settings):

chat.router.enabled (default false).

chat.router.min_confidence (default 0.7).

Env vars tienen prioridad sobre la BD (para tests y overrides rápidos).

4.6. server/chat/tools/
Una tool por archivo. Cada archivo exporta { schema, run }.

Tools actuales (24; el router solo conoce las 9 originales de capas):

Tool	Propósito
get_layer_stats	Estadísticas generales de una capa.
get_layer_schema	Schema real (columnas + top values).
get_layer_metadata	Fuente, fecha, escala, licencia, método y limitaciones.
query_layer	Filas concretas (listado, filtros, orden y top-N).
aggregate_layer	Agregación por una columna.
aggregate_by_admin	Agregación por comuna/provincia/región vía ST_Intersects.
aggregate_by_admin_and_column	Doble agrupación (admin + columna).
compare_layers	Comparación de 2-4 capas por admin en una llamada.
rank_multicriteria	Ranking multicriterio simple con pesos y normalización min-max.
count_near_layer	Conteo por proximidad.
aggregate_near_layer	Agregación por proximidad, agrupada por admin.
spatial_overlay	Intersección, contención y superficie entre capas.
nearest_distance	Distancia mínima, promedio y máxima a la capa objetivo.
get_layer_features	FeatureCollection para pintar en el mapa.
get_station_weather	Clima observado de una estación meteorológica.
get_historical_climate	Series históricas de estaciones (DGA/DGAC), resumen y últimos 12 valores.
get_historical_series	Serie temporal completa (hasta 5.000 puntos) de una estación/indicador.
list_climate_stations	Listado de estaciones meteorológicas disponibles.
get_arclim_forecast	Proyecciones climáticas ARClim por comuna y escenario.
get_wms_layer_info	Metadatos de capas WMS/Copernicus (leyenda, rango, fechas).
get_wms_pixel	Píxel Copernicus: color RGB, fecha, nubosidad y escena (la UI usa el valor numérico de `/api/wms-pixel-value`).
get_wms_available_dates	Fechas con imágenes disponibles en Copernicus para un área.
get_wms_statistics	Estadísticas numéricas de un índice Copernicus con AOI arbitrario, histograma y umbrales.
list_documents	Catálogo de documentos `ready` con metadatos (título, año, editor, páginas, chunks y tags).
search_documents	Fragmentos documentales de `rag.chunks` con cita (Sprint 18-D).
El registro está en tools/index.js. `getToolDefinitions({documentsEnabled})`
quita `list_documents` y `search_documents` cuando el RAG está desactivado.
_helpers.js contiene normalizeArgs y withTimeout.
`search_documents` no usa RPC: consulta `rag.*` con `db.query()` y un embedder
de consulta (`RETRIEVAL_QUERY`). Devuelve pasajes `untrusted`; el orquestador
los cita vía `buildEvidence()` y el frontend los muestra en **Fuentes**. Sus
settings se leen de `chat.documents.*` (18-F).

18-G: `buildEvidence()` extrae layer_ids de `layer_id`, `layer_ids`,
`layer_id_source/targets` y `criteria[]`, y agrega cita `climate` para
`get_historical_series`. `compact()` limita series a 40 puntos, comparaciones
a 40 filas, rankings a top 20 y fechas WMS a 30. El router deja pasar
comparaciones, rankings, overlay, distancias, metadatos, WMS, series y top-N
al orquestador (`isAnalysisQuestion`).

4.7. server/chat/runners.js
Ejecuta cada tool contra la BD activa (Postgres en el VPS; Supabase solo en la demo).

Normalización defensiva de args del LLM:

Coacción de tipos.

Validación de whitelists (METRICS, ADMIN_LEVELS).

Coacción de límites (limit entre 1 y 1000 para features, 1 y 50 para query).

Timeout de 6s por RPC.

4.8. server/chat/domain-classifier.js
Clasificador unificado (40-C.2). Emite en una sola llamada:

json
{
  "domain": "IN" | "OUT",
  "intent": "dato_simple" | "analisis_receta" | "contexto_documental" | "fuera_de_alcance",
  "pipeline": "listado_con_mapa" | "ubicacion_con_distribucion" | "distribucion_con_elementos" | "proximidad_conteo" | null,
  "slots": { "layer_id": "...", "filters": {...}, "group_by": "...", "color_by": "..." },
  "confidence": 0.0-1.0
}
Prompt: CLASSIFIER_SYSTEM_PROMPT, cacheado 5 min. Lee chat.classifier de BD con fallback al hardcodeado.

Parseo defensivo: si el LLM devuelve algo inválido, confidence: 0 y domain: "IN" (fail-open).

Caché de clasificación: 5 min por texto.

4.9. server/chat/unavailable.js
Detector de datos no disponibles (40-D.2). Lee de admin.unavailable_data vía chat_unavailable_data().

Caché: 5 min.

Killswitch: CHAT_UNAVAILABLE_ENABLED (default 0).

4.10. server/db/*
Driver REST de Supabase abstraído. Cambiar de BD = cambiar DB_DRIVER + variables de entorno.

4.11. server/llm/*
Driver LLM OpenAI-compatible. Cambiar de proveedor = cambiar LLM_BASE_URL + LLM_MODEL + LLM_API_KEY.

Auth de Vertex AI: server/llm/drivers/vertex-openai.js.

ADC local (gcloud auth application-default login).

Service Account vía GOOGLE_APPLICATION_CREDENTIALS_JSON.

Workload Identity Federation (producción en Vercel).

4.12. server/rag/*
Pipeline de ingesta de documentos (Sprint 17). No importa `pg`: recibe un pool ya construido, para poder testearse con dobles.

Archivo	Responsabilidad
config.js	Lee RAG_CHUNK_*, RAG_MAX_* y RAG_INSERT_BATCH.
errors.js	RagError con `code` estable para ingestion_runs.error_code.
extract.js	Extracción página a página con pdfjs-dist.
normalize.js	Limpieza de controles/Unicode, des-guionizado y encabezados repetidos.
chunker.js	Chunking por párrafo/oración/sección con solape controlado.
pipeline.js	Validación del manifiesto, idempotencia, embeddings y escritura atómica.
retrieve.js	Retrieval híbrido pgvector + tsv (RRF), umbral y pasajes citables (18-D).
settings.js	Lee chat.documents.* con prioridad de env y caché de 5 min (18-F).
unpublish.js	Marca superseded, borra chunks y deja corrida unpublished (18-F).

La CLI `scripts/ingest_docs.mjs` es el punto de entrada de ingesta y no corre en `api/`.
En runtime, `server/chat/tools/search-documents.js` lee `rag.documents`/`rag.chunks`
con `db.query()` y un embedding `RETRIEVAL_QUERY`; no escribe ni acepta SQL del LLM.
La migración `063_chat_documents.sql` crea el prompt `chat.documents` y las
settings `chat.documents.*`; si la BD no responde, se usa `DOCUMENT_RULES`.

4.13. server/embeddings/*
Driver de embeddings compatible con OpenAI `/embeddings` (Sprint 17). Interfaz `embed(texts[])`, batching, timeout, reintentos con backoff y validación de dimensión. El modelo activo se registra por chunk en `rag.chunks.embedding_model`. En Vertex se usa `task_type=RETRIEVAL_DOCUMENT` al ingerir y `RETRIEVAL_QUERY` al consultar (18-D). Decisión y alternativas en ADR 022.

4.14. server/proxy/* + api/proxy.js
Proxy cerrado para servicios geoespaciales externos (2026-11-06). No acepta URLs arbitrarias: cada servicio declara URL base, parámetros permitidos y límites.

Archivo	Responsabilidad
services.js	Allowlist de servicios (Copernicus WMS/WFS/WMTS, NASA Worldview Snapshots), inyección del INSTANCE_ID y construcción de la URL upstream.
validate.js	Validación de forma/tamaño: BBOX, WIDTH/HEIGHT, TIME, formatos, MAXFEATURES, TILEMATRIX.
handler.js	GET-only, timeout, allowlist de content-types, caché, rate limit y normalización de Retry-After.
cache.js	Caché LRU en memoria para JSON/XML pequeños.
rate-limiter.js	Límite por IP (no distribuido en Vercel; Redis/Nginx en el VPS).

El adapter `api/proxy.js` aplica CORS y escribe la respuesta. El frontend consume `/api/proxy?source=...` mediante `js/utils/externalServices.js`; nunca ve el INSTANCE_ID ni el client secret. Detalle en `docs/integrations/proxy-servicios-externos.md`. En local, `scripts/dev-proxy.mjs` reutiliza `handleProxy()` en el puerto 3001 y el frontend lo detecta con `js/config/proxy.js`.

### 4.2. Configuración del visor y panel admin (Sprints 14-15)

- **Snapshot:** `admin.config_snapshots` guarda la config completa como JSON
  versionado con checksum SHA-256 y una sola fila activa. Las versiones son
  inmutables; publicar crea una nueva y activa la nueva (ADR 024).
- **Índice:** `admin.config_layers` deriva dimensión, grupo, subgrupo, capa,
  tipo, fuente, tiles y config de cada capa. Lo usa el panel para listar y
  buscar; no es la fuente de verdad.
- **CLI:** `npm run config:snapshot -- --dry-run|--publish|--check` importa
  `allTemasConfig`, valida con `configValidator` y publica.
- **API:** `GET /api/config` devuelve el snapshot activo con `ETag`,
  `Cache-Control: public, max-age=300` y `304` si no cambió. Si no hay
  snapshot o la BD falla, responde `503` y el visor usa `allTemasConfig`
  (INV-5). `js/config/loader.js` hace el fetch y el fallback.
- **Taxonomía nativa (46-C):** `GET /api/taxonomy` compila
  `admin.dimensions/groups/subgroups/layers/placements` al mismo shape de
  `allTemasConfig`, valida con `configValidator` y responde con ETag/caché de
  60 s. Se habilita con `TAXONOMY_API_ENABLED=1`; el cliente lo intenta con
  `?taxonomy=1` o `WOLL_TAXONOMY_API` y, si falla, cae a `/api/config` y al
  archivo local.
- **Panel:** `admin.html` + `js/admin/*` sin framework. Secciones: Configuración
  (solo lectura), Capas, RAG, APIs, Taxonomía, Chat IA (CRUD), Demanda (triage),
  Usuarios (owner) y Auditoría (solo lectura). El chip del encabezado indica
  `editable` o `solo lectura`.
- **Auth (ADR 007):** password scrypt, cookie `woll_admin`
  HttpOnly/SameSite=Strict firmada con HMAC, CSRF y rate limit. El login no
  exige TOTP; la lógica queda disponible para flujos sensibles y
  `ADMIN_TOTP_SECRET` nunca vive en la BD.
- **Sesión versionada (26-M.5):** `admin.admin_users.session_version` se
  incrementa al cambiar contraseña, rol, correo o estado. El token firmado
  incluye `ver`; el gate y `/api/admin/session` lo comparan en cada request.
  Las sesiones antiguas sin `ver` se tratan como versión 1.
- **Auditoría:** `admin.audit_log` registra login/logout, actor, resultado, IP
  hasheada y detalle. El panel requiere `DB_DRIVER=postgres`.

### 4.2.1. Usuarios del panel (Sprint 26-M.5)

- **Menú:** `Sistema → Usuarios`, solo `owner`; el editor no ve la sección y
  recibe `403` en `/api/admin/users`.
- **Datos:** `admin.admin_users` sigue siendo la fuente de verdad
  (`username`, `email`, `role`, `activo`, `two_factor`, `last_login_at`).
  `admin.trusted_devices` cuenta los dispositivos activos y
  `admin.password_resets` marca los enlaces pendientes.
- **Alta:** `POST /api/admin/users` crea la cuenta con un hash aleatorio
  inutilizable y envía `account-invite` con un enlace de un solo uso para
  definir la contraseña. El panel nunca recibe ni muestra contraseñas.
- **Edición:** `PUT /api/admin/users` cambia correo, rol o estado. Guardas:
  no se puede desactivar/degradar al último owner ni a la propia cuenta; el
  `username` es inmutable. Todo cambio de rol/correo/estado revoca
  dispositivos e invalida sesiones.
- **Enlace y revocación:** `POST /api/admin/users/access-link` reenvía el
  enlace (máximo 3/hora por usuario) y `POST /api/admin/users/revoke` revoca
  dispositivos y sesiones. Ambas acciones se auditan.
- **CLI:** `npm run admin:user` sigue disponible como recuperación por SSH y
  también incrementa `session_version`.
- **Migración:** `081_admin_user_sessions.sql` agrega `session_version` de
  forma aditiva.

### 4.2.1. Configuración del chat en el panel (Sprint 48)

- **Prompts:** `admin.prompt_templates` versionado. Crear o editar guarda una
  versión nueva y desactiva la anterior; activar una versión histórica la
  copia como versión nueva (no se muta la historia). La versión activa no se
  puede borrar.
- **Settings:** `admin.settings` con tipos `string|number|boolean|json`. Solo
  los settings con `editable=true` se pueden cambiar o borrar; el resto se
  muestra para diagnóstico.
- **Mensajes:** `admin.messages` (`chat.out_of_scope`, `chat.no_response`,
  `chat.llm_error`) editables con fallback al texto hardcodeado.
- **Datos no disponibles:** `admin.unavailable_data` con descripción,
  palabras clave, capas relacionadas, motivo, origen y `verificado_en`
  actualizado al guardar.
- **Golden set:** `admin.golden_cases` (migración 049). El panel permite CRUD
  de casos con `expected` e `history` en JSON y tiers 1-6 (migración 050).
  `npm run golden:seed` siembra los 38 casos del archivo; `node
  scripts/run-golden-set.mjs` lee la tabla y cae a
  `server/chat/__evals__/golden.json` con `--from-json` o si la BD falla.
- **Tools:** `GET /api/admin/chat/tools` devuelve el inventario (`editable:
  false`). No hay POST/PUT/DELETE: una tool es código (CONTRACT §6.2).
- **Endpoints:** `POST /api/admin/prompts`, `POST
  /api/admin/prompts/activate`, `DELETE /api/admin/prompts?id=&version=`,
  `PUT|DELETE /api/admin/settings`, `PUT|DELETE /api/admin/messages`,
  `PUT|DELETE /api/admin/unavailable`, `GET|PUT|DELETE /api/admin/golden`.
  Todos exigen sesión y CSRF; las mutaciones se auditan.
- **Fallback:** si la BD no responde, el chat sigue con prompts, settings y
  mensajes hardcodeados (INV-5); el panel muestra el error sin romper el visor.
- **Migraciones:** 049 (tabla y grants) y 050 (rango de tier). Idempotentes.

### 4.3. Panel RAG: manifiesto, uploads y cola (Sprint 45-A)

- **Manifiesto:** `rag/manifest.json` sigue siendo la fuente versionada. El
  panel lo edita con escritura atómica (`server/admin/rag-manifest.js`).
- **Uploads:** `POST /api/admin/rag/upload` recibe el PDF binario, valida
  `%PDF-` y 25 MB, y escribe `rag/inbox/<slug>.pdf`. Nginx solo permite 30 MB
  en esa ruta.
- **Cola:** `admin.rag_jobs` guarda `dry_run|ingest|reingest|unpublish`,
  estado, actor y resultado. Un solo job activo por slug (índice parcial).
- **Worker:** `scripts/rag-worker.mjs` (imagen `docker/rag-worker`, con
  `pdfjs-dist`) reclama con `FOR UPDATE SKIP LOCKED`, ejecuta
  `server/rag/pipeline.js` o `server/rag/unpublish.js`, actualiza heartbeat
  (`admin.worker_heartbeats`) y termina el job. El API no importa
  `pdfjs-dist`.
- **Panel:** `/admin.html` → RAG muestra manifiesto, documentos, chunks,
  corridas y jobs; permite subir, estimar (dry-run), ingestar, cancelar jobs
  `queued`, editar metadatos y **despublicar** una versión `ready`
  (superseded + chunks borrados, conservando documento y manifiesto).
- **Settings:** `chat.documents.enabled|min_score|top_k` se leen de
  `admin.settings` con prioridad de env y caché de 5 min. El killswitch quita
  `search_documents` de las tools del LLM (18-F).
- **Límites:** el worker usa `RAG_DATABASE_URL` para `rag.*` y
  `DATABASE_URL` para la cola. Jamás corre como superusuario en producción.
- **Fallback:** si el worker o embeddings no están configurados, el visor y el
  chat siguen funcionando; los jobs quedan en cola o fallan con un mensaje
  claro.

### 4.4. Taxonomía normalizada (Sprint 46)

- **Tablas:** `admin.dimensions`, `admin.groups`, `admin.subgroups`,
  `admin.layers`, `admin.layer_placements` y `admin.dimension_initial_items`.
  `layer_placements.config` conserva la variante de estilo por dimensión.
- **Seed:** `npm run taxonomy:seed` toma el snapshot activo (o
  `--from-js`) y llena las tablas. `--force` reemplaza datos existentes.
- **Compilador:** `npm run taxonomy:compile -- --dry-run|--publish|--check`
  reconstruye la forma de `allTemasConfig`, valida con
  `validarConfiguracionGlobal` y publica un `admin.config_snapshots`.
- **Fidelidad:** el seed del snapshot v1 produce exactamente el mismo
  checksum (`f85f80273f3b…`), incluyendo `leyenda` y variantes por dimensión.
- **API nativa (46-C):** `GET /api/taxonomy` compila las tablas normalizadas al
  shape de `allTemasConfig`, valida la config y devuelve `config`, `checksum`,
  `source`, `generated_at` y `warnings`. Cachea 60 s y soporta `ETag/304`.
  Se habilita con `TAXONOMY_API_ENABLED=1`; el cliente la usa con
  `?taxonomy=1`/`WOLL_TAXONOMY_API`. Fallback: `/api/taxonomy` →
  `/api/config` → `allTemasConfig` (INV-5).
- **Panel:** `/admin.html` → Taxonomía permite CRUD de dimensiones, grupos,
  subgrupos y asignaciones, y publicar el snapshot.
- **Migraciones:** 045 (modelo), 046 (updated_by), 047 (extra).

### 4.5. Gestor de capas (Sprint 47)

- **UI:** `/admin.html` → Capas. CRUD de `admin.layers`, upload de GeoJSON o
  ZIP de Shapefile y listado de trabajos.
- **Archivos:** `geojson/uploads/<key>.geojson` (público, ignorado por git)
  como fallback; `geojson/private/<key>.zip` (privado, Nginx 404) como fuente
  Shapefile.
- **Cola:** `admin.layer_jobs`; un job activo por capa. El payload distingue
  `format: "geojson"` o `"shapefile"`.
- **Worker:** `scripts/layer-worker.mjs` ejecuta `load-layer --force --tiles`,
  actualiza `admin.layers.config.source.tiles` con la versión publicada y deja
  el `fallback` GeoJSON. Para Shapefile, descomprime, valida `.shp/.dbf/.shx/
  .prj`, genera el GeoJSON con `ogr2ogr` y carga con `load-layer`.
- **Imagen:** `docker/layer-worker` incluye GDAL y `unzip`; la API queda sin
  GDAL. Volúmenes `geojson/` y `tiles/`.
- **Publicación:** se hace con el compilador de taxonomía; la capa debe
  asignarse a dimensión/grupo/subgrupo antes de publicar.
- **Borrado:** lógico (`activo=false`); no elimina la tabla PostGIS ni los
  tiles.
- **Detalle Shapefile:** `docs/specs/45-panel-admin-operaciones/47-D-shapefile.md`.

### 4.6. Gestor de APIs externas (Sprint 45-B)

- **Registro:** `server/admin/api-registry.js` describe las conexiones
  existentes (Copernicus WMS/WFS/WMTS, Worldview, ARClim, Agromet,
  MeteoChile y embeddings). La allowlist real sigue en
  `server/proxy/services.js`; el panel no acepta URLs arbitrarias.
- **Datos editables:** `admin.api_connections` guarda label, timeout, rate
  limit, activo y el resultado de la última prueba. Los secretos y las URLs
  se referencian solo por nombre de variable de entorno.
- **Prueba:** `POST /api/admin/apis/test` hace una petición controlada desde
  el servidor, sin leer cuerpos grandes y con timeout; guarda HTTP, latencia
  y error. Para embeddings consulta `/models` con la API key del entorno.
- **UI:** `/admin.html` → APIs muestra entorno presente/ausente, última
  prueba y permite editar parámetros no secretos. Una conexión nueva requiere
  código y deploy.

### 4.7. Tiles MVT pregenerados (Sprint 08)

Las capas estáticas o por edición no se sirven desde PostgreSQL en runtime.
El flujo es offline:

```
PostGIS (tabla física)
   │  scripts/build-tiles.mjs (ST_AsMVT, simplificación por zoom)
   ▼
tiles/<layer_id>/<version>/<z>/<x>/<y>.mvt + manifest.json
   │  scripts/tiles-sync.mjs (índice, verificación, retención)
   ▼
Nginx /tiles/ (MIME MVT, gzip, Cache-Control: immutable)
   │
   ▼
Navegador (cliente de tiles, Sprint 08-B)
```

- Cada zoom materializa una vez la geometría simplificada en 3857 y la indexa
  con GIST; los tiles se recortan desde esa tabla. Los candidatos se calculan
  por cobertura real de features, no por bbox de la capa.
- `manifest.json` guarda bbox, zooms, conteo de features, columnas, bytes y
  checksum SHA-256. `tiles/index.json` lista versiones y la activa.
- Una versión publicada es inmutable. Una edición publica una versión nueva y
  la config apunta a ella; la caché se invalida por cambio de URL.
- Nginx sirve archivos: no hay proxy a la API ni a PostgreSQL. Funciona con la
  base detenida.
- Capas de puntos ≤5.000: geometría GeoJSON + valores por API y cluster/heatmap
  en cliente. Por medición, los tiles de puntos pesan más que el GeoJSON gzip.
- Límite por capa: 20.000 tiles; si un zoom lo supera, se publica hasta el zoom
  anterior y se registra en el manifest (`maxzoom` vs `maxzoom_requested`).
- Alta de capa: `load-layer --tiles` encadena tabla + catálogo + tiles + índice.
- Comandos: `npm run tiles:build`, `npm run tiles:sync`, `npm run tiles:check`.
- **Cliente:** `leaflet.vectorgrid@1.3.0` vendorizado en `js/lib`. Se usa en
  `pane: overlayPane` (comparte orden z con las capas SVG) y con `bounds` del
  manifest. El bundle está parcheado para `L.DomEvent.fakeStop` (Leaflet 1.9).
- **Datos para tabla/filtros/CSV:** `GET /api/layer-features?layer_id=...`
  devuelve propiedades desde PostGIS sin geometría. Si la API no responde, el
  visor cae al GeoJSON de respaldo. La paginación y la búsqueda server-side
  llegan en 08-D.
- **Exportación:** `GET /api/layer-export?layer_id=...&format=geojson|csv`
  transmite por lotes desde PostGIS, aplica el mismo filtro y usa las columnas
  visibles del CSV. En Vercel el visor cae al archivo estático/cliente.
- **Tabla server-side:** `/api/layer-features` acepta `search`, `sort`, `order`,
  `filter` y devuelve `total`; la tabla de capas PostGIS pagina 100 por página
  con scroll infinito y busca/ordena en el servidor. `/api/layer-feature`
  entrega una feature con geometría para el zoom/highlight. Las capas GeoJSON
  conservan el renderer local. Nginx cachea esta ruta 10 s por URL
  (`X-Cache-Status`) y `properties` se arma solo con columnas no-geométricas.
- **On-demand:** `/api/layer-tiles?layer_id=&z=&x=&y=` genera MVT con
  `ST_AsMVT` para capas dinámicas; Nginx cachea por URL 5 min. No hay una capa
  dinámica en producción todavía; el cliente acepta `mode: "on-demand"`.
- Capas migradas (08-B/08-C): 40 capas no-punto visibles con `source.type: "postgis"`; `comunas_poligonos` no está en la config. Los puntos quedan en GeoJSON + API.
- Detalle: `docs/specs/08-postgis-fuente-principal/08-A-pipeline-tiles.md`,
  `08-B-piloto.md` y `08-G-ciclo-vida-capas.md`.

### 4.8. Ráster precalculado (Sprint 49 — implementado localmente)

El visor no calcula rásteres. La pendiente, la orientación, la sombra y los
modelos de aptitud se producen **offline** en QGIS/GDAL/GRASS y se publican
como un artefacto versionado. El servidor solo valida, publica y sirve.

```
QGIS/GDAL/GRASS (equipo del analista)
   │  GeoTIFF/COG + CSV de estadísticas
   ▼
raster:publish (CLI offline; GDAL en Podman/Docker)
   ├─ data/raster/<layer>/<version>/source.tif      (privado; data/ denegado)
   ├─ raster/<layer>/<version>/<z>/<x>/<y>.webp|png (público, inmutable)
   ├─ raster/<layer>/<version>/manifest.json
   └─ raster/index.json
   │
   ├─ Nginx /raster/ (Cache-Control: immutable)
   ├─ GET /api/raster-stats (public.raster_stats, solo lectura)
   └─ Sprint 41: recetas MCDA consumen las estadísticas por RPC
```

- **No se adopta GeoServer** ni WMS/WCS propios: no resuelven el análisis y
  agregan un JVM, un catálogo paralelo y superficie de ataque. Ver ADR 027.
- `scripts/raster-publish.mjs` valida, normaliza a COG con `gdal_translate` y
  genera tiles con `gdal2tiles.py` en un contenedor efímero. No calcula
  pendientes, sombras ni MCDA.
- `scripts/raster-sync.mjs` regenera el índice, verifica checksums y aplica
  retención. `public.raster_stats` (migración `052`) guarda el CSV calculado en
  QGIS; `/api/raster-stats` lo expone para la ficha.
- La versión es inmutable: actualizar = publicar una versión nueva y cambiar la
  config. La anterior queda para rollback hasta `raster:sync --prune`.
- El visor carga la capa con `L.tileLayer` (`source.type: "raster"`); no tiene
  tabla, filtros por atributo ni popup de feature, sino una ficha metodológica.
  WebP se usa para RGB/RGBA y PNG para 1 banda/paleta.
- Las estadísticas por comuna/provincia/región se calculan en QGIS y se
  importan como CSV; el servidor solo las lee. El LLM nunca hace álgebra de
  ráster.
- El análisis multicriterio (criterios y pesos) vive en el Sprint 41 (ADR 017).
- Detalle: `docs/specs/49-publicador-raster.md` y `docs/DEV_GUIDE.md` §2.12.

### 4.9. Demanda no satisfecha (Sprint 50)

- **Tabla:** `admin.unanswered_questions` (migración 026 + 053/054/055). Guarda la
  pregunta, razón, clasificación, ruta, ocurrencias, prioridad, decisión,
  sprint y notas. No guarda email, sesión ni historial.
- **Registro:** `maybeLogUnanswered` en `server/handlers/chat.js` registra solo
  preguntas del dominio que el chat no pudo responder; deduplica por fingerprint
  y suma ocurrencias.
- **Panel:** `/admin.html` → Demanda. Vista propia con filtros, detalle, triage
  y brief Markdown descargable. El panel no crea tools.
- **API:** `GET /api/admin/unanswered`, `/stats` y `/brief`; `PUT` para el
  triage. Todas exigen sesión; el `PUT` exige CSRF y audita.
- **RPCs:** `chat_log_unanswered` (upsert), `admin_list_unanswered`,
  `admin_update_unanswered`, `admin_unanswered_stats`.
- **Brief:** pregunta, tipo, ruta, propuesta de tool/RPC, criterios y caso de
  golden. Se implementa en el sprint destino (18, 19, 40-D.3, 42 o 43).

### 4.10. Valor numérico del píxel Copernicus

- **Ruta:** `GET /api/wms-pixel-value?layer_id=&lat=&lon=&date=&buffer_m=`.
  Adapter Vercel: `api/wms-pixel-value.js`; ruta Node: `server/routes/wms.js`.
- **Handler:** `server/handlers/wms-pixel-value.js` valida capa, coordenadas,
  fecha y buffer (5–100 m; default 10 m), aplica rate limit por IP y consulta
  `getStatistics()`.
- **Fuente:** Copernicus Statistical API (`server/copernicus/statistics.js`),
  no el WMS visual. El WMS devuelve RGB y no permite reconstruir el índice.
- **AOI:** `pointBufferPolygon()` en `server/copernicus/aoi.js`; el valor es la
  media del buffer, no un píxel único exacto.
- **Respuesta:** `{ ok, layer_id, indicator, value, unit, date, min, max, stDev,
  sampleCount, noDataCount, percentiles, range, description, note }`. Sin dato:
  `value: null` y `message`.
- **Frontend:** `js/utils/wmsFeatureInfo.js` consulta `GetFeatureInfo` para
  obtener la escena visible y luego pide el valor numérico con esa fecha. El
  segundo endpoint solo aporta el número y sus estadísticas; el panel nunca
  muestra los componentes RGB.
- **Rate limit:** `WMS_PIXEL_RATE_LIMIT_PER_MIN` (default 60) y
  `WMS_PIXEL_RATE_LIMIT_BURST` (default 20), en memoria; sustituible por
  `limit_req` de Nginx en el VPS.
- **Caché:** `server/copernicus/pixel-cache.js` guarda respuestas por
  `layer_id`, coordenada redondeada a 5 decimales (~1,1 m), fecha y buffer.
  TTL `WMS_PIXEL_CACHE_TTL_MS` (default 5 min) y máximo
  `WMS_PIXEL_CACHE_MAX` (default 500). Evita repetir Statistical API ante
  clics repetidos; en Vercel es por instancia y en el VPS es de proceso.
  Responde `X-Pixel-Cache: HIT|MISS`.
- **Credenciales:** `COPERNICUS_CLIENT_ID` y `COPERNICUS_CLIENT_SECRET`.
- **Smoke:** `npm run smoke:pixel -- --layer copernicus_ndvi --lat -27.36 --lon -70.33`.
- **Decisión:** ADR 028; el WMS IDE por píxel queda descartado.

### 4.11. Analítica de uso y decisiones (Sprint 51)

- **Captura de pageviews:** `js/analytics.js` envía `POST
  /api/analytics/pageview` con path, sesión de pestaña y referrer. No usa
  cookies; respeta `DNT`, ignora bots y solo acepta páginas de una allowlist.
  Si el endpoint o la BD fallan, el visor no se afecta.
- **Captura del chat:** `recordChatEvent()` en
  `server/analytics/chat-events.js` se invoca al cerrar una respuesta 200 y
  escribe ruta, tier, dominio, intent, pipeline, tools, latencia, estado y
  abstención. No guarda pregunta, historial ni argumentos.
- **Privacidad:** `server/analytics/hash.js` calcula un HMAC diario de
  IP + user-agent con `ANALYTICS_SALT` en `America/Santiago`; la sesión se
  hashea por separado. Nunca se persiste la IP ni el user-agent.
- **GeoIP:** `server/analytics/geo.js` lee un MMDB local
  (`data/geoip/city.mmdb`) con `mmdb-lib`. Por defecto DB-IP Lite City; MaxMind
  GeoLite2 es opcional. Si no hay base o match, conserva el país de los headers
  y deja región/ciudad nulas. `scripts/update-geoip-city.mjs` descarga y valida
  el archivo; la base no se versiona.
- **API de agregados:** `GET /api/admin/analytics?range=24h|7d|30d` exige
  sesión `owner`. Devuelve totales, serie por hora/día, países, ciudades de
  Chile (celdas < 5 visitas agrupadas en “otros”), páginas, dominios, intents,
  pipelines, tools y feedback. Rango máximo: 90 días.
- **Panel:** `/admin.html` → **Sistema → Métricas**. Tarjetas, serie con
  Chart.js vendorizado, tablas y exportación CSV de agregados. Incluye la
  atribución “IP Geolocation by DB-IP” cuando se usa esa base.
- **Feature flag:** `ANALYTICS_ENABLED=0` apaga captura y endpoint sin
  migración. Sin `ANALYTICS_SALT`, la captura queda desactivada
  (fail-closed). El endpoint responde `204` en todos los casos.
- **Retención:** 90 días para eventos crudos; la RPC
  `analytics_purge_retention(90, dry_run)` se ejecuta con
  `npm run retention:run`. Ver `docs/RETENTION.md`.
- **Decisión:** ADR 029. El MVP no materializa agregados ni usa servicios
  externos de analítica.

---

5. Base de datos — schemas chat, admin y rag
5.1. Schema chat — tablas
chat.chat_catalog: catálogo de capas para el LLM.

chat.chat_layer_stats: stats precalculadas por capa.

chat.chat_attr_stats: stats por atributo (min, max, mean, median, top_values).

chat.audit_run / chat.audit_column / chat.audit_column_results: auditoría de datos (Sprint 37).

5.2. RPCs canónicas (chat.*)
chat_catalog() — catálogo filtrado por capas con tabla física.

chat_layer_stats(layer_id) — stats de una capa.

chat_layer_schema(layer_id) — schema real (columnas + top values).

chat_query(layer_id, filters, limit, offset, order_by, order_dir) — filas concretas con orden y top-N.

chat_aggregate(layer_id, group_by, metric, field, filters) — agregación por columna.

chat_aggregate_by_admin(layer_id, admin_level, metric, field, filters) — agregación por comuna/provincia/región vía ST_Intersects.

chat_aggregate_by_admin_and_column(...) — doble agrupación.

chat_count_near_layer(source, targets, distance_m, filters) — conteo por proximidad.

chat_aggregate_near_layer(source, targets, distance_m, admin_level, filters) — agregación por proximidad.

chat_spatial_overlay(source, targets, operation, filters) — intersección, contención y superficie.

chat_nearest_distance(source, targets, filters) — distancia mínima, promedio y máxima.

chat_historical_series(estacion, indicador, año_inicio, año_fin, limit) — serie completa.

chat_layers_metadata(layers[]) — fuente, fecha, escala, licencia y método.

chat_comuna_centroid(comuna) — centroide comunal para muestrear un píxel WMS.

chat_comuna_geometry(comuna) — polígono GeoJSON y bbox para estadísticas Copernicus.

chat_refresh_stats() — recalcula stats de todas las capas.

chat_upsert_layer(...) — UPSERT de una capa en el catálogo.

chat_column_coverage(layer_id) — cobertura por columna (40-C.3).

5.3. Wrappers (public.chat_*)
PostgREST solo expone public.*. Los wrappers delegan a las canónicas del schema chat.

5.4. Grants
REVOKE ALL FROM PUBLIC, anon, authenticated en todo.

GRANT EXECUTE TO service_role en todo.

Solo el backend (con SUPABASE_SERVICE_KEY) puede ejecutar las RPCs.

5.5. Schema admin — configuración editable (40-D.2)
Tablas:

Tabla	Propósito
admin.prompt_templates	Prompts versionados (chat.system, chat.classifier). Cada cambio crea una versión nueva (version + 1).
admin.settings	Key-value con tipos (chat.router.min_confidence, chat.router.enabled, chat.unavailable.enabled, chat.geojson.enabled, chat.verbose).
admin.messages	Mensajes estándar (chat.out_of_scope, chat.no_response, chat.llm_error).
admin.unavailable_data	Datos que el visor no tiene (produccion_frutales_kg, aptitud_cultivos, rendimiento_por_hectarea, heladas_historicas).
admin.golden_cases	Casos de evaluación del chat (migración 049): level 1-3, tier 1-6, question, expected jsonb, history, activo y updated_by. CRUD desde el panel.
RPCs de lectura (service_role):

chat_get_prompt(id) — devuelve el content de la versión activa.

chat_get_setting(key, default) — devuelve el value (jsonb).

chat_get_message(key) — devuelve el content.

chat_unavailable_data() — devuelve el inventario activo como jsonb.

RPCs de escritura (panel admin; el CRUD del Sprint 48 usa SQL directo con el rol `woll_api` detrás de sesión y CSRF):

admin_set_setting(key, value, by) — UPSERT.

admin_set_prompt(id, content, description, by) — crea versión nueva y desactiva la anterior.

admin_rollback_prompt(id, version, by) — reactiva una versión anterior como nueva versión.

admin_list_prompt_versions(id) — lista todas las versiones de un prompt.

Gobierno (CONTRACT §1.7 y §2):

Versionado: cada cambio de prompt crea una versión nueva. Se puede volver atrás con admin_rollback_prompt.

Golden antes de activar: correr el golden set en staging antes de promover un prompt a producción.

Fallback (INV-5): si la BD no responde, el código usa el hardcodeado. El chat no se rompe sin BD.

Caché: prompts y settings se cachean 5 min en memoria del módulo.

Acceso: SECURITY DEFINER y solo service_role. PostgREST no expone el schema admin. El panel es la única vía de escritura y audita cada cambio.

5.6. Schema rag — índice documental (Sprint 17)
Migración `036_rag_schema.sql`. Diseñado para PostgreSQL propio con pgvector; no usa RPCs ni PostgREST.

Tabla	Propósito
rag.documents	Documento versionado por slug, con sha256, procedencia, licencia, trust_level y estado (ready/superseded/needs_ocr/failed).
rag.chunks	Fragmentos con embedding vector(1024), embedding_model, páginas, sección, sha256 de contenido y tsv español generado.
rag.ingestion_runs	Bitácora de corridas (estado, chunks, modelo, tokens y costo estimado). Sin contenido.

Índices: HNSW coseno sobre `embedding`, GIN sobre `tsv`, único parcial que garantiza una sola versión `ready` por slug.

Roles y RLS:

Rol	Permisos
rag_writer	SELECT/INSERT/UPDATE/DELETE en las tres tablas; secuencias.
chat_ro	SELECT solo de documentos `ready` y sus chunks; lectura de ingestion_runs.

La ingesta calcula los embeddings antes de abrir la transacción y reemplaza la versión anterior en un único COMMIT. El chat consulta con `search_documents` (18-D): embeddings de consulta `RETRIEVAL_QUERY`, retrieval híbrido, pasajes `untrusted` y citas documento/página/sección (CONTRACT §6.6). El rol `chat_ro` queda disponible para un cliente de solo lectura; la API del VPS usa el rol de servicio. La migración `063_chat_documents.sql` agrega el prompt y las settings del bloque documental.

5.7. Schema analytics — uso agregado (Sprint 51)
Migración `083_analytics.sql`. No se expone por PostgREST; solo `woll_api`
tiene grants de lectura/escritura. Sin RLS porque el schema no es público.

Tabla	Propósito
analytics.page_views	Pageviews públicos con página, host de referencia, dispositivo, país/región/ciudad, hash diario de visitante, hash de sesión y request_id. Sin IP ni user-agent.
analytics.chat_events	Respuestas del chat con ruta, tier, dominio, intent, pipeline, tools, latencia, estado y abstención. Sin pregunta ni historial.

Índices: `created_at DESC`, página, país, visitante+fecha, dominio, intent,
ruta y `response_id` único parcial. La RPC
`public.analytics_purge_retention(p_days, p_dry_run)` borra eventos crudos por
`created_at` y devuelve conteos; es `SECURITY DEFINER` y no toca otros schemas.
El panel calcula los agregados al consultar; no hay tablas materializadas en
el MVP.

6. Frontend
6.1. Entry point
index.html — SPA principal (visor).

geodatos.html — portada institucional del VPS. Nginx la sirve en `/` y el
visor en `/visor`, sin cambiar la URL para que los recursos relativos del SPA
resuelvan contra la raíz. Ver `docs/ops/geodatos-vps.md`.

/chat — modo inmersivo de la misma SPA: reutiliza `#map`, `appState.map`,
`initChatUI`, `showResults` y `clearResults`. El mapa aparece a la izquierda
cuando hay capas; el chat del visor (`/visor`) conserva su interfaz anterior.
Implementación: `js/ui/chatImmersiveUI.js` + `css/components/chat-immersive.css`.

js/geodatos.js — menú móvil de la portada.

help.html — manual.

js/app.js — bootstrap.

js/script.js — UI shell (tema, sidebar, modal, responsive).

6.2. Estado
js/store/appState.js — single source of truth.

Mapas de capas, filtros, modos (cluster/heatmap), opacidades, etc.

6.3. Configuración de capas
js/config/allTemasConfig.js — importa todas las dimensiones.

js/config/<dimension>.js — cada dimensión (agua, energía, etc.).

js/config/capasBase.js — capas base del mapa.

js/config/wms_services.js — servicios WMS externos.

6.4. Utilidades clave
js/utils/layerUtils.js — motor de carga de capas (GeoJSON, WMS, glify).

js/utils/glifyAdapter.js — adaptador WebGL.

js/utils/attributeTableUtils.js — tabla de atributos.

js/utils/chatAssistant.js — cliente de /api/chat.

js/ui/chatUI.js — panel del chat.

6.5. Workers
js/workers/layerProcessor.worker.js — transformación GeoJSON off-main-thread.

js/workers/workerPool.js — pool de 4 workers con fallback.

7. Deploy
7.1. Flujo
text
Local → git push origin main → GitHub → Vercel auto-deploy → URL
Rama main → deploy a producción del proyecto Vercel (que en este caso es el ambiente de pruebas).

Rama de feature (futuro) → preview deploy automático.

7.2. Variables de entorno
Configuradas en Vercel → Settings → Environment Variables.

Variables principales (ver .env.example):

SUPABASE_URL, SUPABASE_SERVICE_KEY

LLM_PROVIDER, LLM_BASE_URL, LLM_MODEL, LLM_API_KEY, LLM_MAX_TOKENS, LLM_TEMPERATURE

GOOGLE_APPLICATION_CREDENTIALS_JSON (o las GCP_* de Workload Identity Federation)

ORCHESTRATOR_BUDGET_MS, ORCHESTRATOR_MAX_ITERATIONS, ORCHESTRATOR_DEBUG

CHAT_VERBOSE, CHAT_GEOJSON_ENABLED

CHAT_ROUTER_ENABLED, CHAT_ROUTER_MIN_CONFIDENCE

CHAT_UNAVAILABLE_ENABLED

7.3. Caché
Los archivos estáticos se cachean por CDN de Vercel.

Los deploys invalidan caché automáticamente.

8. Monitoreo
Vercel Logs — Deployments → último → Functions → chat.

Vercel Analytics — métricas de tráfico.

Supabase Logs — queries, errores.

No hay alertas configuradas (a futuro).

9. Roadmap técnico
Corto plazo
Panel admin con CRUD de capas y publicación de snapshots (Sprint 16).

Validar 14/15 en el VPS y rotar secretos (Sprint 26).

CI/CD y entrega versionada (Sprint 27).

Mediano plazo
Ingesta RAG (PDFs + pgvector) — Sprint 17 y 18.

Recetas de análisis (Sprint 41).

Largo plazo
Panel admin con CRUD completo.

APIs externas (meteorología, leyes).

Serving de capas vía MVT (vector tiles).

Chat multi-fuente con citas.

