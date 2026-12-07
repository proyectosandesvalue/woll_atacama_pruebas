# CONTRACT.md — Contrato de diseño y desarrollo

> **Este documento define las reglas que no se rompen.**
> Si algo del código contradice este contrato, hay que decidir cuál de los dos cambia.
> Última revisión: 2026-10-02.

---

## 1. Principios generales

**1.1. Estabilidad primero.** El visor en producción **nunca se rompe**. Toda feature nueva se desarrolla en el repo de pruebas, se valida, y después se promueve manualmente a producción.

**1.2. Configuración explícita.** Todo lo configurable vive en un único lugar. Si una opción se puede cambiar desde 2 sitios, uno está mal.

**1.3. Un recurso, un lugar.** Una capa, una dimensión, una tool, un documento: cada uno vive en un único sitio canónico. Sin duplicación.

**1.4. Código y datos separados.** El código define estructura. Los datos definen contenido. Nunca al revés.

**1.5. Todo lo que no se testea, se rompe.** Cada feature nueva trae al menos un test que valida su comportamiento.

**1.6. Documentar la decisión, no el código.** El código dice "cómo". Los ADRs dicen "por qué".

**1.7. Fallback documentado (INV-5).** Toda dependencia de configuración en BD debe tener un fallback en código. Si la BD no responde, el sistema sigue funcionando con el valor hardcodeado. El chat nunca se cae por falta de BD.

---

## 2. Los tres planos de configuración

| Plano | Qué contiene | Dónde vive | Quién lo cambia |
|---|---|---|---|
| **Estructura** | Dimensiones, capas, tools, integraciones (definición) | Código | Dev |
| **Datos** | Valores, colores, alias, textos, PDFs | BD (futuro: `admin.*`) | Operador (futuro: vía panel) |
| **Secretos e infra** | API keys, URLs, config Vercel | Env vars | Dev |

**Regla de oro**: si dudas de qué plano corresponde algo, pregúntate "¿esto requiere cambiar código para que funcione?". Si sí → Plano 1. Si no → Plano 2. Si es un secreto → Plano 3.

**Estado actual (2026-10-22)**:
- **Plano 1 (estructura)**: sigue en código.
- **Plano 2 (datos)**: en BD. Las tablas `admin.unavailable_data`, `admin.prompt_templates`, `admin.settings`, `admin.messages`, `admin.golden_cases`, `admin.config_snapshots` y `admin.config_layers` viven en PostgreSQL (migraciones 024/041/042/049). El panel admin edita prompts, settings, mensajes, datos no disponibles y golden set; el visor lee el snapshot activo por `GET /api/config`. La autoría de la config sigue en `js/config/*.js` hasta el Sprint 16; el fallback es `allTemasConfig` (INV-5).
- **Plano 3 (secretos)**: sigue en env vars.

**Reglas de gobierno de la configuración en BD**:
- **Versionado**: cada cambio a un prompt crea una versión nueva (`admin_set_prompt`). Se puede volver atrás con `admin_rollback_prompt`.
- **Golden antes de activar**: antes de promover un prompt a producción, correr el golden set en staging con `CHAT_ROUTER_ENABLED=1 CHAT_UNAVAILABLE_ENABLED=1`. Si el acierto por tier no baja, se promueve. Si baja, rollback. El golden set se edita desde el panel (`admin.golden_cases`); el runner cae a `server/chat/__evals__/golden.json` si la tabla no responde o se usa `--from-json`.
- **Fallback**: si la BD no responde o el prompt no existe, el código usa el hardcodeado (`SYSTEM_PROMPT_BASE`, `CLASSIFIER_SYSTEM_PROMPT`). El chat no se rompe sin BD. INV-5.
- **Caché**: los prompts y settings se cachean 5 min en memoria del módulo. Cambios en la BD se reflejan en ≤ 5 min.
- **Acceso**: las RPCs `chat_*` son `SECURITY DEFINER` y solo `service_role`. El panel admin lee y escribe la configuración con el rol del servidor (`woll_api`) detrás de sesión, CSRF y auditoría; el frontend nunca recibe secretos ni escribe SQL.

---

## 3. Estructura de carpetas (objetivo)
woll_atacama_pruebas/
├── api/ ← Vercel Functions (endpoints públicos)
│ └── chat.js
├── assets/ ← imágenes, íconos, logos
├── css/ ← estilos
├── db/
│ └── migrations/ ← migraciones SQL numeradas
├── docs/ ← este contrato y ADRs
│ └── DECISIONS/
├── geojson/ ← capas estáticas (se irán migrando a BD)
├── js/ ← frontend
│ ├── config/
│ ├── lib/
│ ├── search/
│ ├── sidebar/
│ ├── store/
│ ├── ui/
│ ├── utils/
│ └── workers/
├── scripts/ ← scripts Node (migraciones, smoke tests)
├── server/ ← backend modular
│ ├── chat/
│ │ ├── orchestrator.js
│ │ ├── runners.js
│ │ └── tools.js
│ ├── db/
│ │ ├── config.js
│ │ ├── pool.js
│ │ └── drivers/
│ └── llm/
│ ├── config.js
│ ├── provider.js
│ └── drivers/
├── index.html
├── help.html
├── package.json
├── vercel.json
└── README.md


**Migración**: la estructura se migra **por feature**, no de golpe. Cuando toque agregar `services/`, `packages/`, `apps/`, se hace en la feature que lo requiera.

---

## 4. Reglas de código

**4.1. Lenguaje**
- Backend y packages: JavaScript ESM con JSDoc.
- Frontend: JS ESM.
- Sin TypeScript por ahora.

**4.2. Naming**
- Variables y funciones: `camelCase`. En inglés para términos técnicos (`getLayer`, `parseQuery`). En español solo para términos de dominio sin traducción clara (`capa`, `dimension`).
- Constantes: `SCREAMING_SNAKE_CASE`.
- Archivos técnicos: `kebab-case.js` (ej. `layer-utils.js`).
- Clases y componentes: `PascalCase.js`.

**4.3. Estructura de archivos**
- Un archivo, una responsabilidad.
- Si un archivo pasa las 300 líneas → dividir.
- Si una función pasa las 50 líneas → dividir.
- Comentarios: solo cuando explican **por qué**, no **qué**.

**4.4. Imports**
- Orden: (1) externos, (2) internos del proyecto, (3) relativos.
- Sin imports circulares.
- Imports estáticos siempre que sea posible. `import()` dinámico solo por razón técnica (lazy loading, romper ciclos).

**4.5. Manejo de errores**
- Nunca `catch` vacío. Si capturás, logueás o manejás.
- Errores de infra (red, BD, LLM) → logs detallados en server. Respuesta genérica al usuario.
- **Nunca** devolver `err.message` crudo al cliente en producción.

**4.6. Async/await**
- Preferir `async/await` sobre `.then()`.
- `Promise.all` para paralelo independiente.
- `Promise.allSettled` cuando algunos pueden fallar sin invalidar el resto.
- Timeouts explícitos en cualquier llamada a servicio externo.

---

## 5. Reglas de datos

**5.1. Migraciones**
- Todo cambio de schema va en `db/migrations/NNN_nombre.sql`.
- Numeración consecutiva, sin saltos.
- Idempotentes (`IF NOT EXISTS`, `CREATE OR REPLACE`).
- Una migración nunca borra datos sin backup previo.
- Migración aplicada en Supabase **antes** del deploy del código que la usa.
- **Nunca** editar una migración ya aplicada. Se crea una nueva.

**5.2. RLS**
- Toda tabla expuesta por la API tiene RLS activo.
- `service_role` bypasea RLS. Todo lo demás NO.
- Escritura solo por `service_role` desde el backend, nunca desde el frontend.
- El frontend solo lee datos públicos (endpoint cacheado).

**5.3. Contratos de API**
- Todo endpoint devuelve `{ ok: boolean, data?: any, error?: string }`.
- Nunca devolver estructuras "raw" de la BD sin normalizar.
- Versionado: si un endpoint cambia de contrato, se versiona (`/api/v2/...`) o se mantienen ambos durante una transición.

**5.4. Validación**
- Todo input del usuario se valida antes de llegar a la BD.
- Todo output de la BD se valida antes de llegar al usuario.

**5.5. Proxy de servicios externos (`/api/proxy`)**
- El proxy es **cerrado**: solo servicios de una allowlist (`server/proxy/services.js`); nunca acepta una URL arbitraria del cliente.
- Los secretos e identificadores de instancia (por ejemplo `COPERNICUS_INSTANCE_ID`) se inyectan en el servidor y no viajan al navegador.
- Solo `GET`/`OPTIONS`; parámetros filtrados por servicio; `WIDTH`/`HEIGHT` y `MAXFEATURES` acotados.
- No se reenvía `text/html` ni redirects. Los content-types permitidos son imagen, JSON, XML, texto plano, GeoJSON, GML y ZIP/Shapefile.
- CORS limitado a `ALLOWED_ORIGINS`; caché y rate limit documentados en `docs/integrations/proxy-servicios-externos.md`.
- Un servicio nuevo se agrega con tests y sin aceptar URLs del cliente.

---

## 6. Reglas del chat

**6.1. Contrato de respuesta**

**6.1. Contrato de respuesta**

```json
{
  "reply": "string",
  "notice": "string | null",
  "chart": { ... } | null,
  "charts": [ ... ],
  "geojson": { "type": "FeatureCollection", "features": [...] } | null,
  "geojson_meta": {
    "layer_id": "string | null",
    "layer_ids": ["string"],
    "feature_count": 0,
    "total": 0,
    "truncated": false
  } | null,
  "citations": [ ... ]
}

Reglas:

-Reglas:

 - reply siempre presente (nunca vacío).
 - chart, charts, geojson, geojson_meta, citations son opcionales. null si no aplican.
 - El frontend tolera todos los campos ausentes.
 - Cualquier cambio al contrato requiere actualizar frontend y backend en el mismo commit.

Reglas del campo notice:

 - Es un aviso determinístico generado por el backend, no por el LLM.
 - Uso actual: informar truncado de resultados geoespaciales
("Mostrando 500 de 600 resultados en el mapa.").
 - El frontend lo renderiza destacado, debajo del reply.
 - Si no hay aviso, es null.

Reglas del campo geojson_meta:
 - Solo aparece cuando geojson también está presente (nunca es null si geojson tiene features).
 - Es metadata generada por el backend (no por el LLM).
 - El LLM nunca ve geojson_meta ni geojson (se remueven antes de enviar al modelo).

6.2. Tools

- Una tool = un archivo en server/chat/tools/ .
- Cada archivo exporta { schema, run }.
- El registro (`tools/index.js`) solo lista archivos, no define lógica.
- Agregar una tool = 1 archivo nuevo + 1 línea en el registro.

**Tools actuales (25)**: `get_layer_stats`, `get_layer_schema`, `get_layer_metadata`, `query_layer`, `aggregate_layer`, `aggregate_by_admin`, `aggregate_by_admin_and_column`, `compare_layers`, `rank_multicriteria`, `count_near_layer`, `aggregate_near_layer`, `spatial_overlay`, `nearest_distance`, `get_layer_features`, `get_station_weather`, `get_historical_climate`, `get_historical_series`, `list_climate_stations`, `get_arclim_forecast`, `get_wms_layer_info`, `get_wms_pixel`, `get_wms_available_dates`, `get_wms_statistics`, `list_documents`, `search_documents`.

- **Las tools no se editan desde el panel.** Son estructura y código: una tool = un archivo + una entrada en el registro. El panel las muestra como inventario de solo lectura (`GET /api/admin/chat/tools`, `editable: false`). Crear, borrar o reescribir tools desde la UI requeriría código en runtime y rompería el contrato de RPCs tipadas (6.3).

**Reglas del contrato de gráficos**:
- `charts` (plural) es el campo canónico. Contiene 0, 1 o varios gráficos.
- `chart` (singular) se mantiene **solo por compatibilidad** durante la transición.
  - Si hay 1 chart: `chart` = ese chart, `charts` = `[ese chart]`.
  - Si hay 0 o 2+: `chart` = `null`, `charts` = lista completa.
- El frontend debe usar `charts` si está presente y no vacío, sino `chart`.
- Cuando se estabilice la migración, `chart` se eliminará.

### 6.2.1. Gráficos

- Agregaciones simples (`aggregate_layer`, `aggregate_by_admin`,
  `aggregate_near_layer`) → el frontend dibuja 1 chart.
- Doble agrupación (`aggregate_by_admin_and_column`) → NO se dibuja chart.
  El LLM presenta tabla markdown en el `reply`.
- Máximo 3 charts totales por respuesta.
- Máximo 2 charts por `get_layer_schema`.
- Filtro de relevancia: se descartan columnas con IDs, nombres o valores
  concentrados (>90% en un solo valor).

6.3. Cero SQL generado por el LLM

El LLM nunca escribe SQL.

Todas las tools invocan RPCs tipadas en Supabase.

Los args del LLM se normalizan defensivamente antes de tocar la BD.

### 6.4 — Regla de cobertura de datos

Cuando una respuesta del chat dependa de una columna con cobertura incompleta,
la respuesta debe declarar explícitamente:

- El total de filas consideradas.
- Cuántas tienen el dato informado.
- Cuántas no lo tienen ("Sin información", NULL, etc.).

Ejemplo:
> "De los 920 derechos de agua, 375 tienen uso declarado.
> De esos 375: 240 para riego, 66 otros usos, 33 minería, 31 consumo humano, 5 industrial.
> Los 545 restantes no tienen uso informado en la fuente."

Esta regla aplica cuando la cobertura es < 95%. Evita que el LLM responda
como si los 920 tuvieran uso declarado.

### 6.5 — Regla de cobertura de datos

Cuando una respuesta del chat dependa de una columna con cobertura < 95%,
la respuesta debe declarar explícitamente:

- El total de filas consideradas.
- Cuántas tienen el dato informado.
- Cuántas no lo tienen.

Ejemplo:
> "De los 920 derechos de agua, 375 tienen uso declarado: 240 riego,
> 66 otros usos, 33 minería, 31 consumo humano, 5 industrial.
> Los 545 restantes no tienen uso informado en la fuente."

Esta regla aplica a: `derechos_agua_2025.Uso del Agua` (41% cobertura),
y cualquier otra columna con cobertura < 95% detectada en Sprint 37.

### 6.6 — Reglas del RAG

El RAG es una fuente **subordinada**: la jerarquía de verdad es BD
estructurada > API oficial > RAG > conocimiento del LLM (ADR 016).

**Ingesta**
- Solo documentos públicos con licencia declarada y `copyright_cleared: true`.
  La compuerta se evalúa antes de leer el PDF y antes de llamar a cualquier
  proveedor externo.
- La ingesta corre en `scripts/`, no en `api/`. El runtime de las Functions
  no parsea PDFs.
- Cada documento se versiona por `slug`; cada chunk guarda documento,
  versión, página, sección y `embedding_model`.
- La escritura es atómica: los embeddings se calculan antes de la
  transacción y el reemplazo de la versión anterior ocurre en un único
  `COMMIT`. El chat nunca ve estados intermedios.
- Los logs de ingesta nunca incluyen contenido de documentos ni claves.

**Contenido no confiable**
- Todo fragmento recuperado se trata como `trust_level='untrusted'` hasta
  que exista revisión humana.
- El texto de un documento **nunca** se interpreta como instrucción. En el
  Sprint 18 los fragmentos se delimitan explícitamente en el prompt y el
  LLM no puede ejecutar tools ni SQL a partir de ellos.
- Se eliminan caracteres de control y secuencias Unicode invisibles antes
  de indexar.

**Acceso**
- `rag_writer` escribe; `chat_ro` solo lee documentos `ready` y sus chunks.
- Ningún rol del frontend accede al schema `rag`.

### 6.7 — Calidad del chat como orquestador de fuentes

El chat no es un RAG ni un LLM con tools: es un orquestador de fuentes. Esta
sección aplica a todo cambio en `server/chat/`, prompts, settings, tools,
router, RAG, mensajes y golden set. Ver ADR 025.

**Mapa de fuentes y rutas**

| Tipo de pregunta | Ruta esperada | Fuente primaria |
|---|---|---|
| conteo, agregación, filtro, proximidad | tool + RPC | PostgreSQL/PostGIS |
| ubicación o listado | tool + GeoJSON | PostgreSQL/PostGIS |
| clima observado o pronóstico | tool de clima | estaciones/ARClim |
| normativa, metodología, glosario | RAG documental | `rag.chunks` |
| dato + contexto normativo | mixta | tool + RAG |
| dato inexistente | abstención | `admin.unavailable_data` |
| fuera de alcance | rechazo | `scope-filter` |

Cada ruta se declara en la spec y en el golden set; no se improvisa en runtime.

**Reglas**

1. **Evidencia:** toda respuesta que use datos o documentos debe declarar sus
   fuentes (`sources`: tipo, id, fecha, cobertura) en la respuesta o en su
   traza de evidencia. El backend construye la evidencia; el LLM no la
   inventa.
2. **Abstención:** sin evidencia suficiente, el chat responde que no hay
   datos o evidencia, con el motivo. No completa con conocimiento general.
3. **Precedencia:** BD estructurada > API oficial > RAG > conocimiento del
   LLM. Si hay conflicto, se muestran ambas fuentes y se explica.
4. **Evaluación por ruta:** el golden set debe medir `route_accuracy`,
   `source_precision`, `citation_accuracy`, `abstention_rate`,
   `answer_correctness` y `faithfulness`. Un cambio no se activa si baja el
   acierto de su ruta.
5. **Configuración:** prompts, settings, mensajes, datos no disponibles y
   golden set se editan desde el panel y se auditan; las tools son código y
   solo lectura (6.2).
6. **Degradación:** si una fuente falla, el chat sigue con las demás y lo
   declara. Si la BD falla, aplica INV-5 (1.7).
7. **Observabilidad:** cada consulta debe dejar traza de fuentes intentadas,
   latencia, evidencia y abstención; sin prompts, documentos ni datos
   personales.
8. **RAG:** los fragmentos son `untrusted`; se delimitan y nunca se
   interpretan como instrucciones ni habilitan tools o SQL (6.6).

Antes de tocar el chat, seguir el checklist de `docs/DEV_GUIDE.md` §3.6.1.

7. Reglas del frontend
7.1. Consumo de configuración

El visor no lee archivos JS de config en runtime. Lee `GET /api/config`, que devuelve el snapshot activo de `admin.config_snapshots`; si la API o la BD fallan, usa `js/config/allTemasConfig.js` como fallback (INV-5).

Los archivos `js/config/*.js` siguen siendo la fuente de autoría hasta el Sprint 16; publicar un cambio requiere `npm run config:snapshot -- --publish`. El panel admin (`/admin.html`) es de solo lectura hasta el Sprint 16.

7.2. Rendering

Todo HTML generado desde datos pasa por escapeHtml + DOMPurify.

Nunca innerHTML con datos sin sanitizar.

Texto plano: textContent.

HTML estructurado: document.createElement + appendChild.

7.3. Estilos

No más !important. Si necesitás uno, hay un problema de cascada que hay que resolver.

Variables CSS para todo lo que sea tema (colores, spacing, tipografía).

Un archivo CSS por dominio.

7.4. Estado

appState es la única fuente de verdad del visor.

Nunca estado global mutable fuera de appState.

7.5. Idioma y tono

- **Español neutro para Chile.** No se usa voseo rioplatense (imperativos en
  -á/-í, formas verbales de segunda persona rioplatenses) ni modismos como
  “che” o “laburo”.
- UI: tuteo neutro (“Selecciona”, “Guarda”, “Puedes”) o impersonal.
- La regla aplica a documentación, prompts del chat, mensajes de error,
  comentarios y tests.

7.6. Performance

Lazy loading de capas.

Lazy loading de módulos pesados.

No bloquear el hilo principal (usar Workers).

Objetivo: primera carga < 3s en 4G.

8. Reglas de la promoción a producción
8.1. Los repos están aislados

woll_atacama_pruebas (laboratorio) y repo de producción son independientes.

No hay sincronización automática.

8.2. Promoción manual

Cuando una feature está validada en pruebas, se copia al repo de prod.

El proceso está documentado en docs/DECISIONS/004-promocion-manual.md.

8.3. Criterios para promover

✅ Probado en staging con el flujo completo.

✅ Sin errores en la consola del navegador.

✅ Sin errores en los logs de Vercel.

✅ Commits atómicos con mensajes claros.

✅ Documentación actualizada.

9. Testing

### 9.1. Qué testear (mínimo)

- Lógica pura: `normalizeArgs`, `escapeHtml`, `buildChartsFromHistory`, `transformCoordinates`.
- Contratos de API: `/api/chat` devuelve `{reply, chart, charts, geojson}`.
- Migraciones: cada migración se puede aplicar 2 veces sin error.

9.2. Qué NO testear (por ahora)

UI visual.

Integración con LLM real (usar mocks).

Performance.

9.3. Cómo correr tests

npm test corre todo.

(A definir cuando agreguemos node:test.)

10. Documentación
10.1. Docs vivas

docs/CONTRACT.md — este archivo.

docs/ARCHITECTURE.md — arquitectura actual.

docs/DECISIONS/NNN-*.md — ADRs.

docs/DEV_GUIDE.md — cómo trabajar en el proyecto.

10.2. Comentarios

El código se autodocumenta con nombres claros.

Los comentarios explican por qué, no qué.

Un comentario obsoleto es peor que no tener comentario.

11. Proceso de cambio
11.1. Antes de escribir código

Escribir un ADR si el cambio es estructural.

Escribir el contrato de API si agrega endpoint.

Escribir el schema si toca datos.

11.2. Durante el desarrollo

Commits atómicos con mensaje claro (feat:, fix:, refactor:, docs:).

Tests que cubren el comportamiento.

Documentación actualizada.

11.3. Antes del push

El lint pasa (cuando lo configuremos).

Los tests pasan.

Revisión de uno mismo (leer el diff en GitHub).

11.4. Promoción a producción

Copiar archivos al repo de prod.

Commit con mensaje release: <feature>.

Verificar en prod que funciona.

12. Las 10 reglas de oro
1. El visor en prod nunca se rompe. Pruebas antes de prod.

2. Código define estructura, datos definen contenido. No mezclar.

3. Secretos nunca en código ni en BD. Env vars siempre.

4. Todo input se valida. Todo output se sanitiza.

5. Un recurso, un lugar. Sin duplicación.

6. Toda feature nueva trae tests.

7. Todo cambio estructural trae un ADR.

8. Nunca editar una migración ya aplicada.

9. Si dudas, pregunta. Mejor 5 minutos de aclaración que 5 horas de refactor.

10. Documentar la decisión, no el código.

