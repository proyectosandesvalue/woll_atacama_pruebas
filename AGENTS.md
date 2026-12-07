# AGENTS.md — Plataforma_WOLL_Atacama

## Contexto

Plataforma Territorial Water Oriented Living Lab Atacama: WebGIS para la Región de Atacama, Chile. Archivos estáticos (sin build) + servidor Node persistente en VPS + PostgreSQL/PostGIS/pgvector + Nginx + LLM OpenAI-compatible. El repo de producción es `vps` (`woll_atacama_vps`) y la instancia oficial es `https://visor.atacamawoll.cl/`.

**VPS único (2026-12-07):** Vercel y Supabase quedaron **obsoletos**. No agregar features, endpoints, configuración ni optimizaciones para Vercel. Los adapters `api/*.js`, `vercel.json` y la documentación de demo se conservan como legado histórico, pero no se mantienen. Todo cambio se implementa y valida primero en el repo `vps` contra PostgreSQL/PostGIS/pgvector y Nginx. Ver ADR 005 y Sprint 26.

**Antes de cambiar código, lee en este orden:**

1. `docs/CONTRACT.md` — reglas que no se rompen.
2. `docs/ARCHITECTURE.md` — cómo está armado el sistema hoy.
3. `docs/ROADMAP.md` — qué sprint está activo y qué sigue.
4. `docs/DEV_GUIDE.md` — cómo hacer las tareas habituales.
5. `docs/CHANGELOG.md` — historial de cambios y bugs ya corregidos.

Si el código contradice el CONTRACT, no decidas por tu cuenta: señálalo y deja que el dev elija cuál de los dos cambia.

## Mapa de documentación

| Si necesitas… | Lee… |
|---|---|
| Reglas que no se rompen | `docs/CONTRACT.md` |
| Reglas de calidad del chat (rutas, evidencia, abstención, evaluación) | `docs/CONTRACT.md` §6.7 + `docs/DECISIONS/025-calidad-chat-orquestador-fuentes.md` |
| Demanda del chat (preguntas sin respuesta, triage y brief) | `docs/specs/50-demanda-no-satisfecha.md` + `server/handlers/admin-unanswered.js` + `docs/help/demanda-no-satisfecha.md` |
| Cómo está armado el sistema hoy | `docs/ARCHITECTURE.md` |
| Qué sprint sigue o está activo | `docs/ROADMAP.md` |
| Cómo hacer una tarea habitual | `docs/DEV_GUIDE.md` |
| Por qué se tomó una decisión | `docs/DECISIONS/` |
| Por qué el píxel Copernicus usa Statistical API y no WMS IDE | `docs/DECISIONS/028-valor-pixel-copernicus-statistical-api.md` |
| Qué cambió y qué bugs se corrigieron | `docs/CHANGELOG.md` |
| Retención de logs y datos operativos | `docs/RETENTION.md` |
| Spec de un sprint | `docs/specs/` |
| Integraciones externas y proxy | `docs/integrations/` |
| Publicar la portada Geodatos y el visor en el VPS | `docs/ops/geodatos-vps.md` |
| Qué archivo hace qué (mapa rápido) | `README.md` → “Mapa de archivos y responsabilidades” |

Antes de crear un archivo nuevo, comprobar si ya existe uno canónico en `README.md`/`ARCHITECTURE.md`. Un recurso, un lugar.

## Skills

OpenCode descubre skills en `.opencode/skills/<id>/SKILL.md` (local, ignorado por git) y `~/.config/opencode/skills/` (global). El modelo solo ve `name` + `description`; el cuerpo se carga con la tool `skill`.

Las skills son locales y **no se versionan**: `.opencode/` está en `.gitignore`. Si se comparte el repo, cada persona debe copiar las skills que use.

Cargar la skill que aplique **antes** de implementar.

**Autoinvocables:**

| Skill | Cuándo |
|---|---|
| `spec-writer` | Nueva feature o cambio de roadmap: escribir/actualizar la spec antes de código |
| `manual` | Manuales técnicos, arquitectura, setup, despliegue |
| `frontend-design` | UI, sidebar, paneles, leyendas, chat |
| `accessibility` | WCAG, teclado, lectores de pantalla, contraste |
| `nodejs-backend-patterns` | Endpoints, proxy, handlers, middleware, auth, DB |
| `nodejs-best-practices` | Decisiones de arquitectura Node, async, seguridad |
| `seo` | Metadatos, indexabilidad, sitemap, datos estructurados |
| `javascript-pro` | JS/ESM, async, Web Workers, memoria y APIs |
| `postgres-pro` | PostGIS, pgvector, EXPLAIN, índices, VACUUM |
| `debugging-wizard` | Bugs, memoria, loops, crashes, stack traces |
| `security-reviewer` | Secretos, SSRF, RLS, dependencias, vulnerabilidades |
| `rag-architect` | Chunking, embeddings, pgvector, hybrid search, evaluación |
| `code-reviewer` | Revisión de diffs/PR: bugs, seguridad, performance, tests |
| `architecture-designer` | ADRs, arquitectura, trade-offs (VPS/plataforma) |
| `test-master` | Tests con `node:test`, integración, E2E, flaky tests |

**Explícitas** (`opencode/autoinvoke: false`; invocar con `@skill-id` o por nombre):

| Skill | Cuándo |
|---|---|
| `api-designer` | REST/OpenAPI para Sprint 19 |
| `devops-engineer` | Sprint 26: Docker Compose, Nginx, TLS, CI/CD |
| `monitoring-expert` | Sprint 26: logs, healthchecks, alertas |
| `secure-code-guardian` | Auth, input, OWASP, hardening (15/16/26-H) |
| `sql-pro` | SQL complejo/CTE/window; para Postgres preferir `postgres-pro` |
| `the-fool` | Pre-mortem, red team, stress-test de decisiones |

**Built-in:** `opencode` (configurar OpenCode) y `report` (reportar bugs de OpenCode).

Reglas:
- No cargar más de 1-2 skills por tarea; si no aporta, no usarla.
- Si una skill no existe en el repo, no inventarla: proponer instalarla o escribir el trigger en `AGENTS.md`.
- Las skills no reemplazan al CONTRACT ni a las specs: son guías de ejecución.
- Para agregar una skill: copiarla a `.opencode/skills/<id>/SKILL.md`, asegurar un `description` con “Úsala cuando…”, y agregar el trigger aquí si es una regla del proyecto.
- **Features nuevas o cambios de roadmap:** cargar `spec-writer`, crear/actualizar la spec en `docs/specs/` y esperar aprobación antes de implementar.

## Reglas operativas

- **Idioma:** español neutro para Chile. Prohibido el voseo rioplatense (imperativos en -á/-í, formas verbales de segunda persona rioplatenses) y modismos como “che” o “laburo”. Usar tuteo neutro (“escribe”, “usa”, “tienes”, “puedes”, “aquí”) o impersonal. Aplica a UI, documentación, prompts, mensajes de error, tests y commits.
- **Ramas:** un solo dev, se commitea **directo a `main`**. Sin `develop`.
- **Commits:** `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`; un commit por sub-sprint con el ID (`feat: sprint-06-A backend geoespacial`).
- **Migraciones:** `db/migrations/NNN_nombre.sql`, idempotentes. Nunca editar una ya aplicada; crear una nueva.
- **Infraestructura:** no agregar dependencias o servicios específicos de Vercel/Supabase que no sean portables al VPS sin un ADR que lo justifique.
- **Migración a Docker/VPS:** desde el inicio de la imagen PostgreSQL (PostGIS + pgvector) en Docker, todo el desarrollo es para el entorno Docker/VPS. Vercel + Supabase quedan congelados para demo; no agregar features ni dependencias específicas. La imagen local se replica en el servidor.
- **Chat:** el LLM nunca escribe SQL; solo invoca RPCs tipadas.
- **RAG:** la ingesta corre en `scripts/` (nunca en `api/`); los PDFs viven en `rag/inbox/` fuera de git y todo fragmento se marca `untrusted`. El corpus se declara en `rag/manifest.json` con licencia y `copyright_cleared: true`.
- **Leyes (BCN/DGA):** la ingesta curada vive en `scripts/ingest-bcn.mjs` y `rag/legal/*.json` (agua, agricultura, catálogo DGA y las siguientes dimensiones); se guarda solo la versión vigente y `BCN_SECRET` vive en `.env`. El chat no llama a BCN en vivo: el texto se ingiere al RAG (`.md`/`.txt`/`.html` además de PDF) y se cita norma/artículo. Sin `license_cleared` no se publica en el manifiesto. **Licencia BCN:** los contenidos de Ley Chile están bajo CC BY-NC-ND 4.0, pero los textos legales están fuera del derecho de autor; la CC cubre metadatos, compilaciones y contenidos complementarios. La API prohíbe la indexación masiva o el almacenamiento persistente de gran escala sin autorización: para el corpus completo o uso comercial, pedir autorización a la BCN. La página de la DGA es fuente primaria de agua, pero cinco reglamentos del núcleo están escaneados: el pipeline no hace OCR, así que se usa la versión BCN en texto o se aplica OCR antes de cargar. Ver `rag/legal/descarga-dga.md`.
- **Proxy externo:** `/api/proxy` es cerrado (allowlist en `server/proxy/services.js`); `INSTANCE_ID` y `CLIENT_SECRET` viven solo en el servidor. Ver `docs/integrations/proxy-servicios-externos.md`.
- **Secretos:** solo en variables de entorno. `.env.staging` está en `.gitignore`.
- **Seguridad frontend:** CSP en Nginx sin `unsafe-eval`; librerías y tipografías vendorizadas en `js/lib/` y `css/fonts/` (sin CDN); datos de API/GeoJSON escapados antes de `innerHTML`; `npm audit --omit=dev --audit-level=high` en CI. Ver `docs/specs/28-seguridad-frontend.md`.
- **Privacidad y retención (32):** las páginas `terminos.html`, `privacidad.html` y `fuentes.html` se enlazan desde la portada, el visor y la ayuda. El aviso del proveedor LLM se obtiene de `GET /api/chat/info`; no hardcodear el proveedor. La purga se ejecuta con `npm run retention:run` (365/730 días, `--dry-run` primero). Ver `docs/RETENTION.md` y ADR 011.
- **Tests:** toda feature nueva trae al menos un test (`node:test`).
- **Configuración del visor**: el runtime lee el snapshot activo por `GET /api/config`; publicar con `npm run config:snapshot -- --publish` y verificar con `--check`. El fallback es `allTemasConfig` (INV-5). La taxonomía nativa (`GET /api/taxonomy`) se habilita con `TAXONOMY_API_ENABLED=1` y el cliente con `?taxonomy=1`; si falla, cae a `/api/config`. Panel admin en `/admin.html` con contraseña y sesión; TOTP opcional para flujos sensibles (ADR 007).
- **Capas (47)**: el panel sube GeoJSON a `geojson/uploads/` o un ZIP de Shapefile a `geojson/private/` (Nginx 404), encola en `admin.layer_jobs` y `npm run layer:worker` carga a PostGIS/genera tiles. El worker Shapefile usa la imagen `docker/layer-worker` con GDAL y `unzip`; la API no incorpora GDAL. Luego se asigna en Taxonomía y se publica el snapshot. El borrado es lógico.
- **Ráster (49)**: se produce offline en QGIS/GDAL/GRASS y se publica con `npm run raster:publish` como COG privado + tiles WebP/PNG + manifest + índice + estadísticas por comuna desde CSV de QGIS (migración 052). `npm run raster:sync` regenera el índice, verifica y aplica retención. El servidor no calcula pendientes, sombras ni MCDA en runtime. No se adopta GeoServer (ADR 027). Ver `docs/specs/49-publicador-raster.md`.
- **Detalle horario (79)**: `ingest.station_hourly` guarda una fila por fuente/estación/hora con `payload JSONB`; las particiones mensuales se crean on-demand con `ingest_ensure_hourly_partition` y el upsert usa `ingest_upsert_station_hourly`. El agregado diario sigue en `ingest.indicator_values`; no hay purga automática. Agromet y los adapters JSON escriben ambas tablas; `ingest.runs.metadata.hourly_loaded` cuenta el detalle.
- **Taxonomía (46)**: las dimensiones/grupos/subgrupos/capas viven en `admin.*`; el panel las edita y `npm run taxonomy:compile -- --publish` genera el snapshot que lee el visor. El seed reproduce el snapshot v1 con el mismo checksum.
- **Panel RAG (45-A)**: la UI sube PDFs a `rag/inbox/`, edita `rag/manifest.json` y encola en `admin.rag_jobs`. El worker `npm run rag:worker` (imagen `docker/rag-worker`) extrae, embebe y escribe `rag.*`. El API nunca importa `pdfjs-dist`.
- **Configuración del chat**: los prompts y settings viven en `admin.*` (migración 024). Antes de activar un cambio, correr el golden set. Ver "Gobierno de la configuración del chat".
- **Migraciones**: la `024_admin_config.sql` y la `025_admin_rollback.sql` son las del 40-D.2. No renumerar. La `021_fix_filters_robust.sql` y la `022_fix_match_semantics.sql` son del 40-A (pre-existentes).
- **Nombres de archivo:** no renombrar archivos existentes (`layerUtils.js`, `appState.js`, etc.) para ajustarlos al CONTRACT hasta que se cierre la decisión de naming (Sprint 22-E).
- **Roadmap:** actualizar `docs/ROADMAP.md` al inicio y al cierre de cada sesión.

## Stack

Leaflet 1.9.4, Leaflet.glify, Leaflet.markerCluster, WebGLHeatMap, `geoUtils.getBbox` (sin Turf), DOMPurify 3.0.3, Chart.js 4.4.0 (chat). Vanilla JS ES Modules, CSS custom properties (tema claro/oscuro). Backend demo/staging: Vercel Functions + Supabase + LLM OpenAI-compatible. Producción final: Node persistente + PostgreSQL/PostGIS/pgvector en VPS (ADR 005). Detalle en `docs/ARCHITECTURE.md` §3.

## Comandos

```bash
npm run lint        # ESLint sobre js/ + server/
npm run lint:fix    # ESLint con --fix
npm test            # node:test
npm run catalog     # Genera chat.chat_catalog desde allTemasConfig.js
npm run smoke:db    # Verifica conexión a la BD del driver activo
npm run smoke:chat  # Smoke test end-to-end del orquestador (acepta una pregunta)
npm run smoke:pixel # Verifica el valor numérico Copernicus de un punto (requiere credenciales)
npm run eval:chat   # Golden set completo (equivale a run-golden-set.mjs --all)
npm run ingest:dry  # Ingesta RAG: estima chunks/tokens/costo sin BD ni proveedor
npm run ingest      # Ingesta RAG real (requiere RAG_DATABASE_URL + EMBEDDINGS_*)
npm run ingest:bcn -- --dry-run # Normas BCN: valida rag/legal/norms.json (--fetch/--publish requieren BCN_SECRET)
npm run migrate     # Aplica migraciones al PostgreSQL local
npm run config:snapshot # Valida/publica la config del visor en admin.* (--dry-run/--publish/--check)
npm run admin:user  # Alta/rotación del usuario admin; --new-totp es opcional
npm run rag:worker  # Worker de ingesta RAG (--once para una pasada)
npm run taxonomy:seed    # Siembra dimensiones/grupos/capas desde el snapshot
npm run taxonomy:compile # Compila y publica la taxonomía
npm run layer:worker    # Worker de importación de capas GeoJSON
npm run migrate:status # Estado de migraciones
npm run check:rpcs  # Verifica que las RPCs registradas existan en la BD
npm run db:dump     # Dump de Supabase (SOURCE_DATABASE_URL)
npm run db:restore  # Restore local (TARGET_DATABASE_URL)
npm run db:verify   # Compara origen/destino
npm run backup:db   # Dump cifrado + checksum + offsite (26-G)
npm run backup:drill # Restaura un backup en base descartable y mide RTO
npm run db:extract-rpcs # Genera 038 desde las RPCs heredadas
npm run layer:load  # Carga GeoJSON/Shapefile a PostGIS (--tiles para generar tiles)
npm run tiles:build # Genera tiles MVT de una capa/versión (offline)
npm run tiles:sync  # Publica capas nuevas/editadas y actualiza tiles/index.json
npm run tiles:check # Verifica manifests, tiles y conteo contra la BD
npm run raster:publish # Publica un GeoTIFF/COG como capa ráster (GDAL en contenedor)
npm run raster:sync    # Índice, verificación y retención de rásteres
npm run acceptance:08 # Gate del Sprint 08 (tiles, tabla, filtros, export)
npm run load:30     # Carga 25/50: static, table, mixed y on-demand
npm run db:up       # Levanta PostgreSQL local (Docker Compose)
npm run db:down     # Baja PostgreSQL local
npm run stack:up    # Stack completo dev: postgres + api + nginx (8080)
npm run stack:down  # Baja el stack completo
npm run stack:logs  # Logs del stack dev
npm run dev:api     # Servidor Node persistente en watch (puerto 3000)
npm start           # Servidor Node persistente sin watch
npm run dev:proxy   # Proxy persistente para Copernicus en local (puerto 3001)
npm run dev         # Vercel dev + proxy Copernicus juntos
```

No hay build step. Los scripts que tocan Supabase o el LLM leen `.env.staging` vía `--env-file`, por lo que requieren **Node.js 20.6+**.

## Arquitectura clave

- `js/store/appState.js` — única fuente de verdad para mapa, capas, filtros y UI.
- `js/config/` — una dimensión por archivo (agua, agricultura, clima, energia, mineria, otros, planificacion, riesgos, suelo) + `allTemasConfig.js`, `capasBase.js`, `wms_services.js`, `leyendaAliases.js`, `constants.js`.
- `geojson/` — ~71 GeoJSON estáticos, cargados on-demand.
- `js/utils/` — `layerUtils`, `glifyAdapter`, `wmsUtils`, `attributeTableUtils`, `sidebarUtils`, `searchControl`.
- `server/chat/`, `server/llm/`, `server/db/` — backend del chat (ver ARCHITECTURE §4).
- `server/proxy/` — proxy cerrado de servicios externos; `api/proxy.js` es el adapter (ver ARCHITECTURE §4.14).

## Peculiaridades del visor

**Los alias no coinciden con las claves del GeoJSON.** Normaliza con `.toLowerCase().trim()` en ambos lados al hacer lookup; si no, falla.

**`dataFilter` se ignora en algunos renderizadores.** `cargarCapaIndividual()` crea `dataParaRender` aplicando `dataFilter` *antes* de pasar a glify/heatmap/cluster/`L.geoJson`; `updateLayerFilter()` también lo aplica al reconstruir. Si agregas un renderer nuevo, haz lo mismo.

**Glify `colorCallback` no verifica `dataFilter`.** En `glifyAdapter.js:buildColorCallback()`, agrega la verificación manual si el feature debe filtrarse.

**Glify solo para polígonos.** `GLIFY_CONFIG.USE_GLIFY_RENDERER` y `GLIFY_TYPES` en `constants.js`. Los puntos nunca van a glify; las líneas van a `L.geoJson` (SVG) porque WebGL maneja mal el z-index y el anti-aliasing en líneas.

**Tiles pregenerados (Sprint 08).** Las capas estáticas/edición se sirven como
MVT desde `tiles/<layer>/<version>/<z>/<x>/<y>.mvt`; Nginx no consulta
PostgreSQL. Las capas dinámicas pueden usar `tiles.mode: "on-demand"` contra
`/api/layer-tiles` (ST_AsMVT + caché Nginx); no hay ninguna en producción aún.

Una versión publicada es inmutable: actualizar = generar una
versión nueva (`tiles:sync --changed`) y cambiar la config. Los tiles de puntos
no se generan por defecto (GeoJSON + API pesa menos que MVT). El generador baja
un zoom si la capa supera 20.000 tiles. Ver `docs/DEV_GUIDE.md` §2.11.

**Estaciones meteorológicas.** No usan tiles: `stationsMapUtils.loadLayer()`
consulta `/api/stations-map?variable=&date=&estado=` y dibuja `circleMarker`
con tooltip/sidebar/leyenda. Son valores dinámicos por API sobre puntos fijos;
el on-demand MVT es para polígonos/líneas dinámicos. Ver ADR 013 y 016.

**GeoJSON.** Se conservan los 71 archivos como fallback, fuente de puntos y
respaldo de análisis (`comunas_poligonos`). No borrar sin ADR 016 y sin VPS
validado.

**Cliente de tiles.** `leaflet.vectorgrid@1.3.0` está vendorizado y parcheado
para Leaflet 1.9 (`fakeStop`). La capa va en `pane: "overlayPane"` (no
`tilePane`) y usa `bounds`/`maxNativeZoom` del manifest. La tabla, los filtros y
el CSV piden `GET /api/layer-features` (propiedades sin geometría) y caen al
GeoJSON si la API falla. El clic en una fila de la tabla pide
`GET /api/layer-feature` para obtener la geometría de ese feature y hacer
zoom/highlight. La tabla de capas PostGIS pagina 100 por página con scroll
infinito y busca/ordena en el servidor (`serverTable.js`); las capas GeoJSON
siguen con la tabla local. Si agregas una capa con `source.tiles`, verifica
popup, zoom, tabla, filtro y CSV; el total de la tabla debe coincidir con
PostGIS, no con el GeoJSON.

**Capas WMS.** El servicio se declara en `wms_services.js`; en la dimensión, la capa usa `tipo: 'wms'` + `servicio: '<clave>'` (sin `url`). `cargarCapaIndividual` las detecta con `isWMSLayer()` y crea `L.tileLayer.wms` con `createWMSLayer()`. Los filtros por atributo no aplican en cliente (los gestiona el servidor).

**Selector de fecha Copernicus.** La disponibilidad se consulta por mes al abrir el calendario (WFS), no al activar la capa; el historial llega a 2017-01-01 y las marcas son azules (las DGA siguen rojas).

**Valor numérico del píxel.** Al hacer clic en una capa Copernicus, `js/utils/wmsFeatureInfo.js` pide `GET /api/wms-pixel-value?layer_id=&lat=&lon=&date=&buffer_m=10` y muestra el valor del indicador (media, mín, máx, desviación, píxeles) en la barra de información. No usa los RGB de `GetFeatureInfo`, que solo aporta escena, fecha y nubosidad. Las fórmulas viven en `INDEX_SPECS` (16 índices) de `server/copernicus/statistics.js`; el endpoint aplica rate limit por IP, caché en memoria (5 min, coordenada redondeada) y requiere `COPERNICUS_CLIENT_ID/SECRET`.

**`capas` es el índice maestro del tema.** `grupos.<x>.capas` reutiliza subconjuntos por diseño; un duplicado entre `capas` y un grupo es legítimo. Solo es duplicado real dentro del mismo contenedor.

**`getBbox` local** (`js/utils/geoUtils.js`) reemplaza Turf.js en `attributeTableUtils.js`, `layerItem.js` y `search/index.js`. Turf usaba `new Function` y la CSP no permite `unsafe-eval`.

**Web Workers.** `layerProcessor.worker.js` procesa GeoJSON fuera del hilo principal; no bloquees el hilo con datos pesados. El pool se destruye en `beforeunload`; sin `Worker`, hay fallback a `fetch` en el hilo principal.

**Estructura de una capa:** `tipo`/`type` (point/line/polygon/heatmap/wms), `renderer`, `dataFilter` (filtro de usuario), `hiddenAttributes` (categorías ocultas por leyenda).

## Chat IA

- **Dos entradas:** `/chat` es el shell inmersivo (mapa a la izquierda cuando hay capas, chat a la derecha, divisor arrastrable) y `/visor` conserva el chat lateral antiguo. `/chat` reutiliza `#map`, `initChatUI`, `showResults` y `clearResults`; no duplica el mapa ni el backend. Ver `docs/ops/geodatos-vps.md`.
- **Antes de tocar cualquier componente del chat**, lee `docs/CONTRACT.md` §6.7
  y el checklist `docs/DEV_GUIDE.md` §3.6.1. La calidad se mide por ruta
  (tool/RAG/mixta), por evidencia y por abstención, no solo por la respuesta.
- Las preguntas que el chat no puede responder se registran en
  `admin.unanswered_questions` y se gestionan en el panel → **Demanda**. El
  panel no crea tools: genera un brief Markdown para el sprint que corresponda.
  No se guardan datos personales.
- Endpoint `api/chat.js`: handler delgado. Capas de defensa previas al orquestador: `input-validator`, `rate-limiter` (en memoria), `geo-filter`, `scope-filter` y `domain-classifier`.
- Orquestador: L1 (tool calling) + L2 (síntesis forzada). `ORCHESTRATOR_MAX_ITERATIONS` controla las rondas de tools (default 1, mínimo 1). Presupuesto: `ORCHESTRATOR_BUDGET_MS` (default 8000).
- **25 tools**, una por archivo en `server/chat/tools/`: 14 de capas/análisis (`get_layer_stats`, `get_layer_schema`, `get_layer_metadata`, `query_layer`, `aggregate_layer`, `aggregate_by_admin`, `aggregate_by_admin_and_column`, `compare_layers`, `rank_multicriteria`, `count_near_layer`, `aggregate_near_layer`, `spatial_overlay`, `nearest_distance`, `get_layer_features`), 5 de clima (`get_station_weather`, `get_historical_climate`, `get_historical_series`, `list_climate_stations`, `get_arclim_forecast`), 4 de WMS/Copernicus (`get_wms_layer_info`, `get_wms_pixel`, `get_wms_available_dates`, `get_wms_statistics`) y 2 documentales (`list_documents` para el catálogo y `search_documents` para pasajes, Sprint 18-D). `normalizeArgs` y `withTimeout` en `tools/_helpers.js`. Las RPCs tienen timeout de 6 s, con overrides por tool para WMS/estadísticas (hasta 25 s). El router determinístico solo conoce las 9 tools originales de capas (`server/chat/capabilities/registry.js`); las nuevas de análisis, clima y documentos las invoca el orquestador.
- **Cierre de tools (18-G):** `buildEvidence()` cita todas las capas de `compare_layers`, `rank_multicriteria`, `spatial_overlay` y `nearest_distance`, y agrega cita `climate` para `get_historical_series`. `compact()` limita series (40), comparaciones (40/capa), rankings (top 20) y fechas WMS (30). El router deja pasar análisis al orquestador (`isAnalysisQuestion`). Golden activo: 59/59. `spatial_overlay` con `within`/`intersects` sobre glaciares puede agotar el timeout de 5 s; usar `area` o filtrar por comuna. `get_wms_statistics` requiere `COPERNICUS_CLIENT_ID/SECRET`.
- **Documentos en el chat (18-D/18-F):** `search_documents` busca en `rag.chunks` con pgvector + `tsv` español (RRF). Devuelve pasajes `untrusted` con documento, página y sección; `buildEvidence()` los convierte en `citations` y el frontend muestra **Fuentes**. Las reglas viven en el prompt `chat.documents` (migración 063/065) con fallback `DOCUMENT_RULES`. Los settings `chat.documents.enabled|min_score|top_k` se leen de `admin.settings` (env tiene prioridad, caché 5 min); el killswitch quita la tool del LLM. “Despublicar” encola `unpublish`: el worker marca `superseded`, borra chunks y deja traza `unpublished` (migración 066). Medir con `npm run eval:rag` y el golden set antes de activar cambios.
- El system prompt se cachea 5 min en memoria del módulo.
- **Latencia:** `CHAT_TIMING_ENABLED=1` emite `chat.timing` (JSON por request, sin BD); baseline en `docs/chat-latency-baseline.md`.
- **Concurrencia:** rate limit por IP+sessión, caché de `chat_catalog` (5 min) y semáforo LLM (`LLM_MAX_CONCURRENCY=4`, cola 20; `503` con `Retry-After`).
- **Fast path:** proximidad explícita sin historial se clasifica sin LLM ni catálogo (`server/chat/classifier-fast.js`).
- Contrato de gráficos: `charts` (array) es canónico; `chart` (singular) solo por compatibilidad. Tipos: `pie` (≤ 6 grupos), `bar` (≤ 20), `horizontalBar` (> 20); el frontend dibuja `horizontalBar` como `bar` con `indexAxis: 'y'`. `aggregate_by_admin_and_column` no genera gráfico.
- `CHAT_VERBOSE` (el LLM puede nombrar tools y `layer_id`) y `ORCHESTRATOR_DEBUG` (logs de servidor) son independientes.
- Header `x-opencode-session` para el proveedor OpenCode Go.

### Gobierno de la configuración del chat (Sprint 40-D.2)

Los prompts (`chat.system`, `chat.classifier`), las settings (`chat.router.*`, `chat.verbose`, killswitches), los mensajes (`chat.*`) y el inventario de datos no disponibles viven en tablas `admin.*` de Supabase. Se pueden editar sin deploy.

**Reglas antes de activar un cambio en producción**:
1. Correr el golden set en staging con el prompt/setting nuevo:
   `CHAT_ROUTER_ENABLED=1 CHAT_UNAVAILABLE_ENABLED=1 node --env-file=.env.staging scripts/run-golden-set.mjs --all`
2. Comparar el acierto por tier con la línea base. Si baja, **no se activa**.
3. Si baja, rollback con `admin_rollback_prompt(id, version, "tu-email")`.
4. Los prompts están versionados. Cada cambio crea una versión nueva (`admin_set_prompt`). Se puede ver el historial con `admin_list_prompt_versions(id)`.
5. Fallback: si la BD no responde, el chat usa el prompt hardcodeado (`SYSTEM_PROMPT_BASE`, `CLASSIFIER_SYSTEM_PROMPT`). INV-5 del CONTRACT.

**Variables de entorno del golden set** (para reproducir la corrida):
- `CHAT_ROUTER_ENABLED=1` (router determinístico).
- `CHAT_UNAVAILABLE_ENABLED=1` (detector de datos no disponibles).
- `CHAT_GEOJSON_ENABLED=1` (geojson en la respuesta).
- `CHAT_VERBOSE=0` (modo producción) o `1` (desarrollo).
- El header del runner imprime estos flags, el modelo y las versiones de prompt.

## Vercel

**Vercel es solo demo/staging.** El despliegue final es el VPS (ADR 005, Sprint 26); no optimizar límites de Hobby como si fueran producción.

`vercel.json` aplica la config de Functions **solo a `api/chat.js`** (`maxDuration: 300`); el resto de endpoints (`arclim-geojson`, `stations-map`, `station-series`, etc.) usa los defaults de Vercel. `excludeFiles` excluye `geojson/`, `db/`, `scripts/`, `docs/`, `help.html`, `session_export.md`, `skills-lock.json`.

## Archivos críticos

- `js/store/appState.js` — estado global.
- `js/utils/layerUtils.js` — `cargarCapaIndividual()`, `dataParaRender`, loader WMS.
- `js/utils/glifyAdapter.js` — `buildColorCallback()` con `dataFilter`.
- `js/utils/wmsUtils.js` — creación de capas WMS.
- `js/utils/attributeTableUtils.js` — tabla, búsqueda, filtros, `refreshAttributeTableIfOpen`.
- `js/config/copernicusLayer.js` — ficha común de capas satelitales (fecha, bandas, leyenda, historial).
- `js/utils/copernicusDateSelector.js` — disponibilidad WFS por mes y fecha histórica de Copernicus.
- `index.html` — entry point de la SPA.

## Agregar una capa

- **GeoJSON:** config en `js/config/<dimension>.js` + archivo en `geojson/`. Sin build; recarga el navegador. Para que el chat la vea, ver `docs/DEV_GUIDE.md` §7.
- **WMS:** servicio en `wms_services.js` + capa con `tipo: 'wms'` y `servicio: '<clave>'` en la dimensión. No requiere GeoJSON local.
- **Copernicus (WMS satelital):** service con `copernicus()` en `wms_services.js` + `copernicusLayer(...)` en la dimensión + grupo `satelite`. Ver `docs/DEV_GUIDE.md` §3.8.
