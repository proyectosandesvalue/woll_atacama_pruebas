# Análisis de capacidad del chat IA — 683 preguntas

> **Documento de análisis · versión 1.0 · 2026-11-27**
>
> **Qué analiza:** la capacidad real del chat IA del Visor Territorial WOLL
> Atacama para responder las **547 preguntas del banco general** y las **136
> preguntas del banco de análisis profundo**.
>
> **Cómo se hizo:** revisión estática del handler, orquestador, router,
> clasificador, 14 tools, RPCs, prompts, evidencia, RAG, golden set y flags de
> ejecución; preclasificación de las 683 preguntas y revisión de los patrones
> que dependen de la arquitectura.
>
> **Resultado principal:** el chat es un buen **motor de consulta y
> exploración**, pero todavía **no es un motor de análisis**. Puede responder
> conteos, listados, mapas, filtros simples y clima básico; no puede resolver
> análisis multicriterio, índices compuestos, proyecciones, optimización,
> sensibilidad, correlación ni escenarios *what-if*.
>
> **Anexo de datos:** [`docs/analisis-capacidad-chat-preguntas.csv`](analisis-capacidad-chat-preguntas.csv)
> — 683 filas con veredicto, motivo y pregunta.
>
> **Baseline:** este documento describe el estado **antes** de las mejoras
> aplicadas el 2026-11-27. Las mejoras y su estado están en §14. Los conteos
> A/B/C/D/E no se recalcularon después de las mejoras; el CSV sigue siendo la
> línea base para comparar.

---

## 1. Veredicto ejecutivo

### 1.1. La conclusión en una frase

El chat sabe **buscar, contar, listar, agregar y pintar** datos del catálogo.
No sabe **decidir, priorizar, proyectar, predecir, optimizar ni explicar
incertidumbre** con el rigor que exigen las preguntas complejas.

### 1.2. Resultado global de las 683 preguntas

| Veredicto | Preguntas | % | Significado |
|---|---:|---:|---|
| **A. Responde hoy** | 136 | 19,9% | Tool y dato disponibles; respuesta end-to-end con evidencia |
| **B. Responde parcial** | 260 | 38,1% | Tool existe, pero hay límites de filtro, escala, serie, overlay o metadato |
| **C. No responde por método/tool** | 143 | 20,9% | No hay motor de análisis, receta, solver o modelo |
| **D. No responde por dato** | 99 | 14,5% | Falta población, precios, demanda, rendimiento, permisos, tenencia o tiempo real |
| **E. Fuera de alcance** | 45 | 6,6% | Dictamen legal, emergencia, consejo financiero o consulta ajena |
| **Total** | **683** | **100%** | |

**Lectura:** solo **1 de cada 5** preguntas se responde completa hoy. Otras **2
de cada 5** se responden a medias. **1 de cada 5** no tiene método o tool. **1 de
cada 7** no tiene dato. **1 de cada 15** debe rechazarse.

> La clasificación `A/B/C/D/E` es una **preclasificación por patrones**,
> revisable. El CSV permite auditarla pregunta por pregunta. Los casos `A` de
> borde se explican en §5.5.

### 1.3. Resultado del banco de análisis profundo

| Bloque | Preguntas | A | B | C | D | E |
|---|---:|---:|---:|---:|---:|---:|
| Multicriterio | 16 | 0 | 0 | 16 | 0 | 0 |
| Índices compuestos | 15 | 0 | 0 | 15 | 0 | 0 |
| Proyecciones | 15 | 0 | 0 | 15 | 0 | 0 |
| Predictivos | 15 | 0 | 0 | 15 | 0 | 0 |
| Optimización | 15 | 0 | 0 | 15 | 0 | 0 |
| Sensibilidad | 15 | 0 | 1 | 14 | 0 | 0 |
| Correlación | 15 | 0 | 0 | 15 | 0 | 0 |
| What-if | 15 | 0 | 0 | 15 | 0 | 0 |
| Método y gobernanza | 15 | 0 | 1 | 14 | 0 | 0 |
| **Total** | **136** | **0** | **3** | **133** | **0** | **0** |

**Lectura:** **ninguna** de las 136 preguntas de análisis profundo se puede
resolver end-to-end hoy. **133** requieren método o tool; **43** de ellas
también requieren datos externos. Las **3 B** son preguntas de proceso
(validación experta), no de cálculo.

### 1.4. Los cinco hallazgos que explican el resultado

1. **El chat es atómico, no compuesto.** Tiene 14 tools que responden una
   operación cada una. No tiene un motor que combine criterios, pesos,
   normalización, restricciones y sensibilidad en un solo análisis.
2. **Las tools tienen semántica estrecha.** Los filtros numéricos por rango no
   llegan a la RPC; `query_layer` no ordena ni hace top-N; la proximidad solo
   cuenta, no intersecta ni calcula áreas; la serie histórica devuelve resumen y
   últimos 12 valores, no la serie completa.
3. **El catálogo no tiene procedencia.** El chat cita `layer_id` y tool, pero no
   fuente, fecha, escala, licencia ni método. Sin eso, un experto no puede
   validar una respuesta profunda.
4. **El golden set no mide análisis.** Tiene 53 casos, 48 activos, casi todos de
   conteo, listado, filtro, RAG y abstención. No hay casos de multicriterio,
   índice, proyección, predicción, optimización, sensibilidad, correlación ni
   *what-if*.
5. **La ruta `analisis_receta` está declarada, pero no implementada.** El
   clasificador la nombra; el router no tiene pipelines de análisis; el
   orquestador no tiene tools de análisis. El Sprint 41 sigue pendiente.

### 1.5. Los cinco talones de Aquiles principales

| # | Talón | Qué bloquea | Evidencia |
|---|---|---|---|
| 1 | **No hay capa de análisis/recetas** | 133 preguntas profundas + 10 de operación | `domain-classifier.js` declara `analisis_receta`; no hay pipeline ni tool; Sprint 41 pendiente |
| 2 | **Tools demasiado estrechas** | ~150 preguntas B | `_helpers.js` bloquea filtros array; `query_layer` máx. 50 sin orden; `count_near_layer` solo cuenta |
| 3 | **Metadatos y procedencia ausentes** | Toda respuesta experta | `chat_catalog` no tiene fuente/fecha/escala; `evidence.js` cita solo `layer_id` y tool |
| 4 | **Golden set sin análisis** | No se puede medir mejora | 53 casos, 0 de análisis profundo; solo 2 de 3 casos `analisis` son abstención |
| 5 | **Orquestador y presupuesto cortos** | Comparaciones multi-capa y multi-comuna | `ORCHESTRATOR_MAX_ITERATIONS` default 1; presupuesto 8 s; RPC 6 s; ARClim 10 s; máximo 4 tools por pregunta |

---

## 2. Método y límites

### 2.1. Qué se revisó

| Archivo o módulo | Qué se verificó |
|---|---|
| `server/handlers/chat.js` | Pipeline, router, orquestador, feedback, respuesta |
| `server/chat/orchestrator.js` | Iteraciones, presupuesto, compactación, evidencia |
| `server/chat/router.js` | Pipelines, umbral, degradación |
| `server/chat/domain-classifier.js` | Intents, slots, límites del clasificador |
| `server/chat/classifier-fast.js` | Fast path de proximidad |
| `server/chat/prompts.js` | 23 reglas, catálogo, límites de tools, historial |
| `server/chat/tools/*.js` | 14 tools y sus esquemas |
| `server/chat/tools/_helpers.js` | Normalización de argumentos, timeouts, límites |
| `db/migrations/001`, `004`, `021`, `039` | Catálogo, RPCs, filtros, series, WMS |
| `server/chat/evidence.js` | Citas, cobertura y geojson |
| `server/chat/charts.js` | Tipos y límites de gráficos |
| `server/chat/__evals__/golden.json` | Cobertura del golden set |
| `rag/manifest.json`, `server/rag/*` | Corpus y retrieval |
| `.env.example`, `.env.staging`, `AGENTS.md` | Flags, defaults y divergencias |

### 2.2. Cómo se clasificaron las 683 preguntas

Se usaron las etiquetas de los bancos y las restricciones de la arquitectura:

- **A:** la tool existe, el dato está en el catálogo y la operación es directa.
- **B:** la tool existe, pero la operación requiere un límite, un workaround,
  una capa WMS, una serie completa, un metadato o una interpretación.
- **C:** no hay tool/método para la operación (multicriterio, índice,
  proyección, modelo, solver, sensibilidad, correlación, escenario).
- **D:** falta el dato (población, precios, demanda, rendimiento, permisos,
  tenencia, tiempo real, salud, aire).
- **E:** el portal no debe responder (legal, emergencia, finanzas personales,
  otro territorio).

La preclasificación está en el CSV. Es una **hipótesis de arquitectura**, no una
corrida real de las 683 preguntas. La corrida real puede mover casos entre A y B.

### 2.3. Límites del análisis

- **No se ejecutaron las 683 preguntas** contra el LLM ni contra la base. Se
  revisó el código y se clasificaron patrones.
- **No se inspeccionó la base de producción.** No se sabe cuántas capas tienen
  tabla física, cuántos registros tienen ni cuán actualizadas están.
- **No se auditó el prompt activo en la BD.** Se analiza el fallback
  `SYSTEM_PROMPT_BASE` y el flujo; la versión activa puede diferir.
- **Los flags cambian el comportamiento.** Router, detector de datos no
  disponibles, verbose y geojson tienen killswitches. La conclusión asume la
  configuración de producción documentada, no todos los entornos.
- **La clasificación A/B es conservadora en unos casos y optimista en otros.**
  El CSV existe para corregirla con evidencia.

---

## 3. Arquitectura actual del chat

### 3.1. Pipeline en 10 pasos

```text
1. POST /api/chat
2. input-validator        → text, history, sessionId
3. cost guard + rate limit
4. scope-filter            → bloquea código, precios de consumo, otros temas
5. domain-classifier       → domain, intent, pipeline, slots, confidence
6. unavailable detector    → admin.unavailable_data (killswitch)
7. router determinístico   → 4 pipelines de capas o null
8. orquestador ReAct       → LLM + tools + síntesis forzada
9. evidencia               → citations, geojson, charts, notices
10. respuesta              → reply, charts, geojson, citations, no_disponible
```

### 3.2. Módulos y responsabilidad

| Módulo | Responsabilidad | Límite relevante |
|---|---|---|
| `input-validator` | Valida texto e historial | 1.000 caracteres, 6 turnos |
| `scope-filter` | Bloquea temas obvios fuera de dominio | Regex conservador |
| `domain-classifier` | Clasifica dominio, intent, pipeline y slots | LLM Flash-Lite, no determinístico |
| `router` | Ejecuta pipelines de capas | Solo 4 pipelines y 9 tools |
| `orchestrator` | Ciclo ReAct y síntesis | 1-3 iteraciones, 8 s |
| `tools` | 14 operaciones atómicas | Sin composición ni análisis |
| `evidence` | Citas, cobertura, geojson | Sin fuente/fecha/escala |
| `charts` | Gráficos desde tool results | 3 gráficos, top 10, sin tornado/Pareto |
| `RAG` | Búsqueda documental | 2 PDFs, solo Postgres |

### 3.3. Router vs orquestador

| Ruta | Qué resuelve | Cobertura |
|---|---|---|
| Router determinístico | listado, ubicación, distribución, proximidad | Preguntas simples de capas |
| Orquestador | Todo lo demás | Clima, RAG, comparaciones, análisis incompletos |
| Fast path | Proximidad explícita sin historial | Un subconjunto muy acotado |

El router **no conoce** las tools de clima, RAG ni análisis. El orquestador las
conoce, pero no tiene herramientas para calcular un ranking, un índice o un
escenario.

### 3.4. Flags y presupuesto

| Variable | Default documentado | Efecto |
|---|---|---|
| `ORCHESTRATOR_MAX_ITERATIONS` | 1 (AGENTS.md); 3 en código; 2 en `.env.staging` | Limita rondas de tools |
| `ORCHESTRATOR_BUDGET_MS` | 8.000 | Corte total del ciclo |
| RPC timeout | 6.000 | Cada tool |
| `get_arclim_forecast` timeout | 10.000 | Puede exceder el presupuesto |
| `CHAT_ROUTER_ENABLED` | 0 en `.env.example`; 1 en staging web (ADR 019); verificar VPS | Sin router, todo va al LLM |
| `CHAT_UNAVAILABLE_ENABLED` | 0 | Sin detector, no avisa datos faltantes |
| `CHAT_GEOJSON_ENABLED` | 1 | Permite pintar mapas |
| `CHAT_VERBOSE` | 1 en `.env.example`; 0 recomendado | Expone tools/layer_ids |

**Riesgo:** la divergencia de `ORCHESTRATOR_MAX_ITERATIONS` (1/2/3) hace que el
mismo chat se comporte distinto según el entorno. Un análisis que necesita tres
pasos puede funcionar en local y fallar en producción.

La línea base de latencia (`docs/chat-latency-baseline.md`) confirma el riesgo:
p95 extremo a extremo de **15,2 s**, p95 del servidor de **12,5 s** y p95 del
orquestador de **17,5 s**. El presupuesto de 8 s se evalúa al inicio de cada
paso, no durante una tool o una llamada al LLM; las tools de proximidad llegaron
al timeout de 6 s. Además, el clasificador cuesta ~1,1 s p50 y se paga en todas
las consultas. Para análisis multi-paso, el presupuesto actual no alcanza.

### 3.5. La ruta que falta

El clasificador declara cuatro intents:

```text
dato_simple | analisis_receta | contexto_documental | fuera_de_alcance
```

Pero `analisis_receta` **no tiene pipeline, tool ni receta**. El propio prompt
del clasificador dice que la usarán los Sprints 41 y 43. En la práctica, una
pregunta de análisis se clasifica como `dato_simple` (y falla por tools) o como
`fuera_de_alcance` (y se rechaza). Esa es la brecha arquitectónica central.

## 4. Capacidad real por tool

### 4.1. Las 14 tools

> **Baseline:** esta sección describe las 14 tools originales. Las 21 tools
> actuales y sus cambios están en §14. Las filas de `query_layer`,
> `get_arclim_forecast` y las nuevas tools se leen como "antes de la mejora".

| Tool | Qué hace | Puede responder | No puede responder | Límite clave |
|---|---|---|---|---|
| `get_layer_stats` | Stats precalculadas: count, min, max, media, mediana, desv. estándar, top 5 | Totales, rangos, distribuciones simples | Stats filtradas por comuna, año o rango; tendencias | Precalculado y potencialmente desactualizado; sin filtros |
| `get_layer_schema` | Columnas y tipos de una capa | "¿Qué columnas tiene?" | Valores, series, relaciones | Solo esquema |
| `query_layer` | Filas con filtros columna=valor | Listados simples, filtros de igualdad o contiene | Top-N, orden, rangos numéricos, filtros espaciales | Máx. 50 filas, sin `ORDER BY`, filtros objeto |
| `aggregate_layer` | Agrupa por una columna con count/avg/sum/min/max | Distribuciones por tipo, uso, estado | Doble agrupación, ranking entre capas, filtros numéricos | Un solo `group_by`, top 50 |
| `aggregate_by_admin` | Agrupa por comuna/provincia/región vía `ST_Intersects` | Conteos y métricas por comuna | Ranking multi-capa, índices, filtros espaciales finos | Una métrica, top 50, sin doble grupo |
| `aggregate_by_admin_and_column` | Doble agrupación admin + columna | "¿Cuántos X por comuna según Y?" | Tres dimensiones, ranking compuesto | Máx. 200 filas |
| `count_near_layer` | Cuenta features de A a menos de N metros de B | "¿Cuántos X están cerca de Y?" | "¿Cuáles?", distancia mínima, intersección, área | Solo cuenta; no devuelve lista ni geometría |
| `aggregate_near_layer` | Cuenta por admin | "¿Cuántos X cerca de Y por comuna?" | Lista, distancia, área | Solo cuenta |
| `get_layer_features` | FeatureCollection para mapa | "¿Dónde están?", "muéstrame" | Análisis espacial, filtros bbox, áreas | 500 por defecto, 1.000 máximo; sin filtro espacial |
| `get_station_weather` | Clima actual por comuna/estación | Temperatura, humedad, viento, lluvia actual | Pronóstico, series, variables no disponibles | Solo actual; depende de estaciones online |
| `get_historical_climate` | Stats + últimos 12 valores de una estación/indicador | "¿Cuánto llovió en 1997?", promedios, mín/máx | Serie completa, tendencia, estacionalidad, cambio de régimen | Solo resumen y 12 valores |
| `list_climate_stations` | Lista estaciones | "¿Qué estaciones hay?" | "¿Qué variable mide cada una?" | No devuelve variables por estación |
| `get_arclim_forecast` | Consulta ARClim para una comuna | 5 indicadores: `hot_days`, `tasmax_mean`, `tasmin_mean`, `frost_days`, `pr_sum` | Los otros 21 índices ARClim; ranking entre comunas; año exacto | 5 indicadores, 1 comuna, API externa 10 s |
| `search_documents` | RAG híbrido sobre `rag.chunks` | Catastro frutícola 2018/2024 | Normativa, PRC, calidad de agua, metodología ARClim | 2 PDFs, top 5, umbral 0,62, solo Postgres |

### 4.2. Límites de las RPCs que no se ven en el schema

| Hallazgo | Evidencia | Consecuencia |
|---|---|---|
| La RPC de filtros soporta arrays y operadores `gt`, `gte`, `lt`, `lte`, `in`, `between` | `db/migrations/021_fix_filters_robust.sql` | La base podría hacer rangos numéricos |
| Pero `normalizeArgs` convierte cualquier `filters` array en `{}` | `server/chat/tools/_helpers.js` | **Los operadores avanzados son inaccesibles desde el chat** |
| `query_layer` no tiene `ORDER BY` | `db/migrations/021_fix_filters_robust.sql` | No puede responder "el más grande", "top 10", "ordena" |
| `query_layer` corta en 50 | `server/chat/tools/query-layer.js` | Listados grandes quedan truncados |
| `get_layer_features` corta en 500/1.000 | `server/chat/tools/get-layer-features.js` | Mapas grandes quedan incompletos |
| `get_layer_stats` usa tablas precalculadas | `chat.chat_layer_stats` y `chat.chat_attr_stats` | Stats no reflejan cambios recientes ni filtros |
| `get_historical_climate` devuelve `stats` + `muestra_ultimos_12` | `db/migrations/039_legacy_rpcs.sql` | No hay serie completa ni tendencia |
| `get_arclim_forecast` solo acepta 5 indicadores | `server/chat/tools/get-arclim-forecast.js` | No cubre los 26 índices ARClim |
| `search_documents` solo corre en Postgres | `server/chat/tools/search-documents.js` | En Supabase demo el RAG queda no disponible |
| El catálogo omite WMS y capas sin tabla física | `db/migrations/004_chat_catalog_exist_filter.sql` | 22 WMS (Copernicus, turismo, agroindustria) no son consultables |

### 4.3. Lo que el catálogo no guarda

`chat.chat_catalog` guarda `layer_id`, `display_name`, `dimension`,
`geometry_type`, `attributes` y `description`. **No guarda**:

- fuente institucional;
- fecha de actualización;
- escala;
- licencia;
- método de captura;
- unidad de medida;
- cobertura geográfica;
- limitaciones.

`build_catalog.mjs` tampoco los completa: solo cruza la configuración con las
tablas físicas. `buildEvidence()` cita `layer_id` y tool, no la fuente ni la
fecha. Por eso el chat no puede responder con rigor "¿de cuándo es?", "¿cuál es
la fuente?", "¿a qué escala?" ni "¿puedo citarlo?".

### 4.4. Cómo se construye la respuesta

| Etapa | Qué hace | Límite |
|---|---|---|
| `buildPayloadFromPipeline` | Tabla markdown + resumen + charts + geojson | Muestra 5 filas en la tabla |
| `compact()` | Prepara el resultado para el LLM | 40 filas, 15 features de muestra, top 5 valores |
| `buildGeojsonLayersFromCtx` | Prepara capas para el mapa | 500 features |
| `buildChartsFromHistory` | Genera gráficos desde tool results | 3 gráficos, top 10, pie/bar/horizontalBar |
| `buildEvidence` | Citas y advertencias | `layer_id` + tool, sin fuente/fecha |
| `finish` | Ensambla reply, charts, geojson, citations, notice | No hay objeto `analysis` |

**Consecuencia:** el LLM ve una muestra compactada, no los datos completos. No
puede calcular un ranking exacto, una suma por subgrupo ni una serie completa a
partir de esa muestra. Si la tool no calcula, el modelo no puede "leer" los
datos para calcularlos. Esa es la razón técnica por la que el análisis profundo
no se resuelve con prompt.

---

## 5. Resultado de las 683 preguntas

### 5.1. Global

| Veredicto | General (547) | Profundo (136) | Total (683) |
|---|---:|---:|---:|
| A. Responde hoy | 136 | 0 | 136 |
| B. Parcial | 257 | 3 | 260 |
| C. Sin método/tool | 10 | 133 | 143 |
| D. Sin dato | 99 | 0 | 99 |
| E. Fuera de alcance | 45 | 0 | 45 |
| **Total** | **547** | **136** | **683** |

### 5.2. Banco general por familia

| Familia | Total | A | B | C | D | E |
|---|---:|---:|---:|---:|---:|---:|
| A. Expertos | 165 | 46 | 85 | 0 | 23 | 11 |
| B. Gestión pública | 86 | 24 | 38 | 0 | 17 | 7 |
| C. Sector productivo | 90 | 18 | 41 | 0 | 25 | 6 |
| D. Sociedad civil | 56 | 22 | 25 | 0 | 2 | 7 |
| E. Operación | 46 | 2 | 29 | 10 | 1 | 4 |
| F. Perfiles económicos | 72 | 18 | 27 | 0 | 21 | 6 |
| Transversales | 20 | 6 | 12 | 0 | 1 | 1 |
| Control | 12 | 0 | 0 | 0 | 9 | 3 |
| **Total** | **547** | **136** | **257** | **10** | **99** | **45** |

**Lectura:** los expertos y el sector productivo tienen la mayor proporción de
preguntas parciales; los perfiles económicos y de gestión pública concentran
las brechas de dato. La familia E (operación) no se resuelve por chat: sus 10
preguntas C son operaciones de panel, worker o CLI, no análisis.

### 5.3. Banco general por tipo de pregunta

| Tipo | Total | A | B | C | D | E |
|---|---:|---:|---:|---:|---:|---:|
| Listado | 118 | 64 | 41 | 3 | 10 | 0 |
| Conteo | 60 | 27 | 11 | 1 | 21 | 0 |
| Legal | 52 | 0 | 11 | 0 | 0 | 41 |
| Proximidad | 50 | 5 | 45 | 0 | 0 | 0 |
| Decisión | 45 | 0 | 32 | 5 | 6 | 2 |
| Comparación | 43 | 5 | 36 | 0 | 2 | 0 |
| Clasificación | 42 | 12 | 29 | 1 | 0 | 0 |
| Serie | 32 | 12 | 14 | 0 | 6 | 0 |
| Cruce | 27 | 0 | 18 | 0 | 9 | 0 |
| Financiera | 25 | 0 | 0 | 0 | 24 | 1 |
| Cualitativa | 20 | 0 | 4 | 0 | 15 | 1 |
| Documental | 19 | 1 | 14 | 0 | 4 | 0 |
| Predictiva | 14 | 10 | 2 | 0 | 2 | 0 |

**Los datos duros:**

- **Decisión, cruce y financiera tienen cero A.** El chat puede informar, pero
  no decidir ni cruzar con rigor.
- **Proximidad tiene 5 A y 45 B.** La tool existe, pero solo cuenta; no dice
  cuáles, no mide distancia mínima, no calcula área.
- **Comparación tiene 5 A y 36 B.** Comparar dos capas o dos comunas exige
  varias tools y el presupuesto/iteraciones no siempre alcanza.
- **Serie tiene 12 A y 14 B.** Las series simples funcionan; las tendencias y
  series completas no.
- **Documental tiene 1 A y 14 B.** El corpus es de dos catastros frutícolas; no
  hay normativa ni metodología general.

### 5.4. Banco profundo por bloque

| Bloque | Total | A | B | C | D | E |
|---|---:|---:|---:|---:|---:|---:|
| Multicriterio | 16 | 0 | 0 | 16 | 0 | 0 |
| Índices | 15 | 0 | 0 | 15 | 0 | 0 |
| Proyecciones | 15 | 0 | 0 | 15 | 0 | 0 |
| Predictivos | 15 | 0 | 0 | 15 | 0 | 0 |
| Optimización | 15 | 0 | 0 | 15 | 0 | 0 |
| Sensibilidad | 15 | 0 | 1 | 14 | 0 | 0 |
| Correlación | 15 | 0 | 0 | 15 | 0 | 0 |
| What-if | 15 | 0 | 0 | 15 | 0 | 0 |
| Método | 15 | 0 | 1 | 14 | 0 | 0 |
| **Total** | **136** | **0** | **3** | **133** | **0** | **0** |

**Ningún bloque profundo tiene una pregunta A.** Los 3 B son
`MC-16` (validar pesos con expertos), `SI-13` (validar sensibilidad) y `MG-09`
(quién validó el método): son procesos, no cálculos.

### 5.5. Los casos A de borde

La etiqueta A es optimista en algunos casos. Estos patrones suelen caer a B al
ejecutarlos:

- **Ranking o superlativo:** "¿qué comuna tiene más días sobre 30 °C?",
  "¿cuál es la estación con la serie más larga?", "¿qué planta tiene mayor
  capacidad?". La tool devuelve valores por grupo o por comuna, no un ranking
  multi-comuna.
- **Intersección o superficie:** "¿qué derechos se superponen con la cuenca?",
  "¿qué superficie disponible hay dentro del límite urbano?". No hay overlay ni
  cálculo de área.
- **Distancia mínima:** "¿qué distancia hay entre los huertos y la planta más
  cercana?". `count_near_layer` cuenta, no mide la distancia mínima.
- **Serie completa:** "¿cómo varió el caudal entre 2010 y 2024?". La tool
  devuelve resumen y últimos 12 valores.
- **Metadatos:** "¿cuál es la fuente?", "¿de cuándo es?", "¿a qué escala?".
- **WMS/copernicus:** "¿cuál es el NDVI promedio?". La capa es WMS y no está en
  el catálogo consultable.
- **ARClim completo:** "¿cuántos índices ARClim hay y qué mide cada uno?" o
  "¿qué comuna tiene más noches tropicales?". La tool solo cubre 5 indicadores.
- **Descarga completa:** "¿puedo descargar todos los registros?". El chat no
  expone exportación; la descarga vive en el visor.

Por eso, de los 136 A, conviene leer **~110-120 como respondibles con
evidencia** y el resto como "respondibles solo si se corrige un límite".

### 5.6. Interpretación

El chat cubre bien la **capa descriptiva** del territorio:

- ¿cuántos hay?
- ¿dónde están?
- ¿qué tipo/estado/uso tienen?
- ¿cómo se distribuyen por comuna?
- ¿qué temperatura hay ahora?
- ¿cuánto llovió en un año?
- ¿qué dice el catastro frutícola?

No cubre la **capa analítica**:

- ¿cuál es el mejor?
- ¿qué pasaría si?
- ¿cómo evoluciona?
- ¿qué relación tiene?
- ¿qué índice compuesto?
- ¿qué sitio optimiza?
- ¿qué tan robusta es la decisión?

Esa frontera es la que hay que cerrar.

## 6. Las preguntas que sí puede responder

### 6.1. Patrones seguros

| Patrón | Ejemplo | Tool | Por qué funciona |
|---|---|---|---|
| Conteo total | ¿Cuántos glaciares hay? | `get_layer_stats` | Stats precalculadas |
| Conteo por comuna | ¿Cuántas lagunas hay por comuna? | `aggregate_by_admin` | Join espacial con comunas |
| Conteo por atributo | ¿Cuántos glaciares por tipo? | `aggregate_layer` | Un `group_by`, count |
| Doble agrupación | ¿Cuántos derechos por comuna y tipo? | `aggregate_by_admin_and_column` | Dos grupos, límite 200 |
| Listado simple | ¿Cuáles son los yacimientos? | `query_layer` | Filas, límite 50 |
| Ubicación/mapa | ¿Dónde están las desaladoras? | `get_layer_features` | FeatureCollection |
| Filtro de igualdad | Derechos consuntivos en Copiapó | `query_layer` | Filtro objeto/contiene |
| Proximidad de conteo | ¿Cuántos derechos a menos de 1 km de un río? | `count_near_layer` | Conteo |
| Clima actual | ¿Qué temperatura hay en Copiapó? | `get_station_weather` | Estación online |
| Clima histórico simple | ¿Cuánto llovió en 1997? | `get_historical_climate` | Resumen + últimos 12 |
| ARClim simple | ¿Cómo cambia la precipitación en Vallenar con SSP2-4.5? | `get_arclim_forecast` | 5 indicadores disponibles |
| Documento del catastro | ¿Cuál es la metodología del catastro frutícola? | `search_documents` | 2 PDFs del catastro |

### 6.2. Veinte preguntas que deberían funcionar hoy

| ID | Pregunta | Tool esperada |
|---|---|---|
| A1-01 | ¿Cuántas estaciones DGA hay por comuna y tipo? | `aggregate_by_admin_and_column` |
| A1-07 | ¿Cuántos derechos de agua hay por comuna y tipo? | `aggregate_by_admin_and_column` |
| A1-11 | ¿Qué comunas están bajo decreto de escasez y en qué año? | `query_layer` / `aggregate_layer` |
| A2-06 | ¿Dónde están las plantas de tratamiento y puntos de descarga? | `query_layer` / `get_layer_features` |
| A4-05 | ¿Dónde están las plantas de embalaje y cámaras de frío? | `query_layer` / `get_layer_features` |
| A5-04 | ¿Cuál es el esquema de la capa de derechos de agua? | `get_layer_schema` |
| A6-06 | ¿Cuántos relaves hay por comuna y estado? | `aggregate_by_admin_and_column` |
| A7-01 | ¿Cuántas áreas protegidas hay por comuna y categoría? | `aggregate_by_admin_and_column` |
| A8-09 | ¿Qué macrozonificación tiene el borde costero? | `query_layer` |
| A9-01 | ¿Cuántas plantas solares, eólicas, hidro y termo hay por comuna? | `aggregate_by_admin_and_column` |
| A10-04 | ¿Qué puntos críticos de invierno hay en la comuna X? | `query_layer` |
| B2-02 | ¿Cuántas áreas protegidas, humedales y glaciares hay en la comuna? | Varias `aggregate_by_admin` |
| B3-03 | ¿Cuál es la UPERM y UPROH de la zona? | `query_layer` |
| B5-02 | ¿Cuántos puntos críticos hay por comuna y tipo? | `aggregate_by_admin_and_column` |
| C1-01 | ¿Qué especies y variedades hay en mi comuna? | `query_layer` |
| C5-01 | ¿Dónde están las plantas desaladoras y acueductos? | `query_layer` |
| D1-01 | ¿Dónde están los APR de mi comuna y qué estado tienen? | `query_layer` |
| F1-01 | ¿Qué se cultiva en mi comuna y qué variedades hay? | `query_layer` |
| A3-07 | ¿Cuál es la temperatura actual en Copiapó? | `get_station_weather` |
| A3-08 | ¿Cuánto llovió en Vallenar en 1997? | `get_historical_climate` |

**Condición:** que la capa exista físicamente en PostGIS, que el atributo exista
y que la pregunta no pida ranking, rango numérico, intersección, superficie,
serie completa o metadato.

### 6.3. Lo que el chat hace bien

- **Traducir lenguaje natural a una tool.** Es su mayor fortaleza.
- **Elegir entre agregación por comuna y por atributo.** El router y el
  clasificador ya lo hacen en casos simples.
- **Pintar resultados en el mapa.** `get_layer_features` cierra el ciclo visual.
- **Citar la capa y la tool.** La evidencia básica existe.
- **Abstenerse en datos declarados.** Si `admin.unavailable_data` está activo,
  avisa; el problema es que el inventario es mínimo.
- **Manejar clima actual e histórico simple.** Es la parte más madura después de
  las capas.

---

## 7. Las preguntas que no puede responder

### 7.1. Por falta de método o tool (C: 143)

| Bloque | Preguntas | Qué falta | Ejemplo |
|---|---:|---|---|
| Multicriterio | 16 | Scoring, pesos, normalización, restricciones, sensibilidad | ¿Qué comunas priorizar para inversión hídrica? |
| Índices | 15 | Índice compuesto, normalización, agregación, validación | ¿Cuál es el índice de estrés hídrico? |
| Proyecciones | 15 | Modelo de tendencia/drivers, horizonte, intervalos | ¿Cómo evoluciona la demanda de agua al 2050? |
| Predictivos | 15 | Modelo, entrenamiento, validación, métricas | ¿Se puede predecir la calidad del agua? |
| Optimización | 15 | Objetivo, restricciones, solver, Pareto | ¿Qué sitios maximizan generación renovable? |
| Sensibilidad | 15 | Barrido de pesos/umbrales, Monte Carlo, robustez | ¿Cómo cambia el ranking si cambia el peso? |
| Correlación | 15 | Pearson/Spearman, regresión, autocorrelación, confusores | ¿Derechos y disponibilidad están correlacionados? |
| What-if | 15 | Escenario base/intervención, delta, incertidumbre | ¿Qué pasa si se instala una desaladora? |
| Método | 15 | Ficha de método, supuestos, versión, validación | ¿Qué método usaste y por qué? |

**Causa raíz:** el chat no tiene un **motor de análisis**. Tiene tools atómicas
que producen componentes, pero no una capa que los combine con un método
reproducible. El LLM no puede calcular el análisis por sí solo: no ve los datos
completos, no ejecuta código y no puede garantizar aritmética exacta.

### 7.2. Por límites de las tools (B: 260)

| Límite | Preguntas afectadas | Ejemplo | Por qué falla |
|---|---:|---|---|
| Filtros numéricos | ~40 | Derechos con caudal > 100 L/s | `normalizeArgs` bloquea arrays; el filtro objeto es texto |
| Top-N / ranking | ~30 | La comuna con más días sobre 30 °C | `query_layer` no ordena; ARClim es por comuna |
| Intersección / superficie | ~35 | Derechos dentro de la cuenca | Solo hay conteo por proximidad, no overlay |
| Distancia mínima | ~15 | Distancia a la planta más cercana | `count_near_layer` no devuelve distancia |
| Serie completa / tendencia | ~30 | Caudal mensual 2010-2024 | `get_historical_climate` devuelve resumen + 12 |
| ARClim completo | ~25 | Noches tropicales, SPI, sequía | Solo 5 indicadores en la tool |
| WMS / Copernicus | ~20 | NDVI promedio, turismo, agroindustria | WMS fuera del catálogo consultable |
| Metadatos / procedencia | ~20 | ¿Cuál es la fuente? ¿De cuándo? | El catálogo no los guarda |
| Comparación multi-capa | ~25 | Glaciares vs derechos por comuna | Requiere varias tools y presupuesto |
| RAG no frutícola | ~20 | Normativa, PRC, calidad de agua | Corpus de 2 PDFs |

### 7.3. Por falta de dato (D: 99)

| Dato faltante | Preguntas | Ejemplo | Qué se necesitaría |
|---|---:|---|---|
| Población y vulnerabilidad | ~20 | ¿Cuánta población se beneficia? | Censo/INE, manzanas, vulnerabilidad |
| Precios y costos | ~20 | ¿Cuál es el valor del suelo? | Mercado inmobiliario, transacciones |
| Demanda de agua/energía | ~15 | ¿Cómo evoluciona la demanda? | Modelos sectoriales, consumo |
| Rendimiento y producción | ~15 | ¿Cuánto rinde una hectárea? | Catastro productivo, expertos |
| Permisos y tenencia | ~10 | ¿Quién es el dueño del predio? | CBR, DOM, catastro parcelario |
| Tiempo real y alertas | ~10 | ¿Hay alerta de calidad? | Sensores, organismos, SLA |
| Salud y aire | ~5 | ¿Qué calidad del aire hay? | Red de monitoreo |
| Turismo y visitantes | ~4 | ¿Cuántos turistas llegaron? | SERNATUR, municipios |

### 7.4. Fuera de alcance (E: 45)

- Dictamen legal o regulatorio.
- Emergencia en curso.
- Asesoría financiera o de inversión.
- Diseño de ingeniería o geotecnia.
- Catastro parcelario o título de propiedad.
- Datos personales o sensibles.
- Navegación o topografía de precisión.

El chat debe abstenerse, no improvisar. El problema es que el inventario
`admin.unavailable_data` solo tiene **2 entradas** (producción frutal y aptitud
de cultivos) y el killswitch está apagado por defecto. Muchas de estas
preguntas no se detectan como "sin dato" y pueden terminar en una respuesta
genérica del LLM.

### 7.5. Quince preguntas que hoy no deberían responderse

| ID | Pregunta | Veredicto | Razón |
|---|---|---|---|
| A1-10 | Derechos con caudal > 50 L/s | B | Filtro numérico inaccesible |
| A2-07 | Descargas a menos de 2 km de un río | B | Solo conteo, no lista |
| A3-02 | Comuna con más días sobre 30 °C | B | ARClim por comuna, no ranking |
| A4-06 | Distancia a la planta de embalaje más cercana | B | No hay distancia mínima |
| A5-10 | Superponer dos capas y calcular intersección | B | No hay overlay |
| A7-03 | Relaves a menos de 5 km de área protegida | B | Solo conteo |
| A8-02 | Zona del PRC para un punto | B | No hay consulta espacial por punto |
| A9-05 | Potencial por comuna | B | Suma/ranking multi-comuna |
| A10-05 | Infraestructura a menos de 2 km de amenaza | B | Solo conteo |
| MC-01 | Ranking de comunas para inversión hídrica | C | No hay multicriterio |
| IC-01 | Índice de estrés hídrico | C | No hay índice compuesto |
| PR-01 | Demanda de agua al 2050 | C/D | No hay modelo ni dato |
| MP-01 | Predecir calidad del agua | C/D | No hay modelo |
| OP-01 | Optimizar sitios renovables | C | No hay solver |
| WI-01 | ¿Qué pasa si se instala una desaladora? | C | No hay escenario |

### 7.6. Cómo se ve el fallo en la respuesta

| Pregunta | Respuesta esperada hoy | Motivo |
|---|---|---|
| Derechos con más de 100 L/s | Error controlado o respuesta incompleta | `normalizeArgs` bloquea filtros array; la RPC no recibe el rango |
| ¿Cuál es la mejor zona para jojoba? | "No hay análisis de aptitud" | `admin.unavailable_data` tiene `sin_receta`; no hay receta |
| ¿Qué comuna tiene más días sobre 30 °C? | Varias llamadas ARClim o respuesta parcial | La tool consulta una comuna por vez; no hay ranking |
| ¿Qué dice la normativa sobre cauces? | "No encontré evidencia documental" | El corpus RAG no tiene normativa; el caso está inactivo |
| ¿Cuántas lagunas hay por comuna? | Tabla/gráfico correcto | `aggregate_by_admin` funciona |
| ¿Dónde están las desaladoras? | Mapa correcto | `get_layer_features` funciona |
| ¿Cuál es el caudal medio histórico? | Resumen + últimos 12 | `get_historical_climate` no devuelve serie completa |
| ¿Qué NDVI promedio tiene la comuna? | No responde | Copernicus es WMS, fuera del catálogo |

**Patrón:** cuando la tool exacta existe, la respuesta es buena. Cuando falta la
tool, el chat intenta aproximar, se abstiene o responde con una muestra. El
problema no es el lenguaje: es la capacidad de cálculo.



## 8. Los talones de Aquiles

### 8.1. Ranking de brechas

| # | Talón | Preguntas afectadas | Impacto | Esfuerzo | Prioridad |
|---|---|---:|---|---|---|
| 1 | No hay capa de análisis/recetas | 133 profundas + 10 operativas | Muy alto | Alto | P0 |
| 2 | Tools sin filtros numéricos, top-N, overlay ni serie completa | ~150 B | Alto | Medio | P0 |
| 3 | Catálogo sin fuente, fecha, escala, licencia ni método | Toda respuesta experta | Alto | Medio | P0 |
| 4 | `analisis_receta` declarada pero no implementada | 133 profundas | Muy alto | Alto | P0 |
| 5 | Orquestador con 1-3 iteraciones, 8 s y máx. 4 tools | Comparaciones y cruces | Alto | Medio | P1 |
| 6 | Contrato de respuesta sin analysis object | 133 profundas | Alto | Bajo-medio | P0 |
| 7 | Golden set sin casos de análisis | Medición de todo lo anterior | Alto | Bajo | P0 |
| 8 | RAG con 2 PDFs y solo Postgres | ~20 documentales | Medio | Medio | P1 |
| 9 | WMS y 21 índices ARClim fuera del alcance | ~45 | Medio-alto | Medio | P1 |
| 10 | Sin captura de pesos, criterios y supuestos | 133 profundas | Alto | Medio | P1 |

### 8.2. Talón 1 — No hay capa de análisis

**Qué pasa:** el chat tiene 14 tools atómicas, pero ninguna que ejecute un
método compuesto. No hay `rank_multicriteria`, `composite_index`,
`trend_projection`, `fit_model`, `optimize`, `sensitivity`, `correlate` ni
`what_if`.

**Evidencia:** `server/chat/tools/index.js` solo registra las 14 tools;
`server/chat/capabilities/registry.js` solo tiene 4 pipelines de capas;
`docs/ROADMAP.md` marca el Sprint 41 (recetas de análisis) como pendiente.

**Consecuencia:** las 133 preguntas profundas quedan en C. El LLM puede
"razonar" una respuesta, pero no puede calcularla con datos completos ni
garantizar reproducibilidad.

**Fix:** implementar una capa de recetas tipadas, con métodos fijos y
versionados, y un contrato de respuesta estructurado.

### 8.3. Talón 2 — Tools demasiado estrechas

**Qué pasa:** las tools hacen una operación, pero no la que las preguntas
necesitan.

- **Filtros:** la RPC soporta `gt`, `gte`, `lt`, `lte`, `in`, `between`, pero
  `normalizeArgs` convierte cualquier array de filtros en `{}`. El LLM solo
  puede pasar objetos `{columna: valor}` y la RPC los interpreta como texto
  (igualdad o contiene).
- **Orden/top-N:** `query_layer` no tiene `ORDER BY` ni un parámetro de orden.
- **Overlay/área:** solo hay conteo por proximidad; no hay intersección,
  superficie ni distancia mínima.
- **Series:** `get_historical_climate` devuelve resumen y últimos 12 valores.
- **ARClim:** solo 5 indicadores, una comuna por llamada.
- **WMS:** fuera del catálogo consultable.

**Consecuencia:** ~150 preguntas B. El chat puede dar una aproximación, pero no
la respuesta exacta que el usuario necesita.

**Fix:** aceptar filtros array/operadores; agregar `order_by`/`limit` a
`query_layer`; crear tools de overlay, área y distancia; crear serie completa;
crear agregación ARClim multi-comuna.

### 8.4. Talón 3 — Catálogo sin procedencia

**Qué pasa:** el catálogo no guarda fuente, fecha, escala, licencia, método ni
cobertura. La evidencia cita `layer_id` y tool, no la fuente.

**Evidencia:** `db/migrations/001_chat_fase1.sql` define `chat_catalog` con
`layer_id`, `physical_table`, `display_name`, `dimension`, `geometry_type`,
`srid`, `description`, `attributes`, `enabled`; no hay campos de procedencia.
`build_catalog.mjs` no los llena. `evidence.js` construye citas con `layer_id`,
`tool` y `label`.

**Consecuencia:** el experto no puede validar la respuesta. El chat no puede
responder "¿de cuándo es?", "¿cuál es la fuente?", "¿a qué escala?" ni "¿cómo
cito?" con precisión.

**Fix:** agregar `source`, `source_url`, `updated_at`, `scale`, `license`,
`method`, `coverage` al catálogo; exponerlos en la ficha y en las citas.

### 8.5. Talón 4 — La ruta de análisis está declarada, pero vacía

**Qué pasa:** el clasificador tiene `analisis_receta`, pero no hay pipeline,
tool ni receta. El prompt del clasificador dice que la usarán los Sprints 41 y
43. El router solo ejecuta pipelines de capas.

**Consecuencia:** una pregunta de análisis se clasifica como `dato_simple` o
`fuera_de_alcance`; en el primer caso falla por tools, en el segundo se rechaza.
No hay un camino intermedio de "te explico el método y te pido los supuestos".

**Fix:** implementar el contrato de `analisis_receta` y un conjunto mínimo de
recetas; mientras tanto, agregar una abstención metodológica explícita.

### 8.6. Talón 5 — Orquestador corto para análisis

**Qué pasa:** el presupuesto es 8 s; cada RPC tiene 6 s; ARClim tiene 10 s; el
máximo de tools por pregunta es 4; las iteraciones varían entre 1 y 3 según
entorno.

**Consecuencia:** un ranking de 9 comunas con ARClim requeriría 9 llamadas;
una comparación de 3 capas + mapa + documento puede superar el límite. El
sistema corta antes de terminar o sintetiza con evidencia parcial.

**Fix:** permitir análisis multi-paso con presupuesto dedicado, cachear ARClim,
paralelizar consultas por comuna y separar "análisis" de "chat rápido".

### 8.7. Talón 6 — Contrato de respuesta sin análisis

**Qué pasa:** la respuesta es `reply`, `charts`, `geojson`, `citations`,
`notice`. No hay un objeto `analysis` con alternativas, criterios, pesos,
supuestos, resultados, incertidumbre, validación y limitaciones.

**Consecuencia:** aunque una tool calculara un ranking, el frontend no sabría
mostrarlo de forma consistente; el LLM lo narraría en texto libre y se perdería
la reproducibilidad.

**Fix:** definir un `analysis` object versionado y renderizarlo en una ficha
analítica.

### 8.8. Talón 7 — Golden set sin análisis

**Qué pasa:** 53 casos, 48 activos; 31 tool, 6 RAG, 6 abstención, 3
fuera_de_alcance, 2 mixtos. Solo 3 casos de categoría `analisis`: 2 son
abstención (jojoba/olivos) y 1 es un conteo de concentración. No hay casos de
multicriterio, índice, proyección, predicción, optimización, sensibilidad,
correlación ni what-if.

**Consecuencia:** no se puede medir si una mejora en tools/prompt realmente
mejora el análisis. El equipo optimiza para lo que mide, y hoy mide consulta.

**Fix:** agregar 40-60 casos profundos con métricas de método, supuestos,
incertidumbre y reproducibilidad.

### 8.9. Talón 8 — RAG con corpus mínimo

**Qué pasa:** `rag/manifest.json` tiene 2 PDFs (catastro frutícola 2018/2024).
No hay normativa, PRC, metodología ARClim, calidad de agua ni guías DGA.
`search_documents` solo corre en Postgres; en Supabase demo queda no disponible.

**Consecuencia:** las preguntas documentales y mixtas fallan o se limitan al
catastro frutícola. Los 5 casos RAG/normativos del golden set están inactivos.

**Fix:** ampliar el corpus con normativa, PRC, metodologías y guías; medir
retrieval; mantener el killswitch.

### 8.10. Talón 9 — WMS y ARClim fuera del alcance

**Qué pasa:** el catálogo del chat solo incluye tablas físicas; las 22 capas WMS
quedan fuera. Los 26 índices ARClim no están en el catálogo; la tool solo cubre
5.

**Consecuencia:** no se puede consultar NDVI, NDWI, MSI, turismo, agroindustria
ni 21 índices ARClim. El usuario ve la capa en el visor, pero el chat no la
puede analizar.

**Fix:** agregar un adaptador de WMS/ARClim con metadatos y, si se necesita
análisis, ingestar los valores como tablas o rásteres con estadísticas.

### 8.11. Talón 10 — Sin captura de pesos, criterios y supuestos

**Qué pasa:** el chat no tiene un flujo para preguntar "¿qué criterios y pesos
quieres usar?", "¿qué horizonte?", "¿qué escenario?", "¿qué restricciones?".
El clasificador extrae `layer_id`, `filters`, `group_by`, `color_by`, pero no
criterios, pesos, supuestos ni horizonte.

**Consecuencia:** cualquier análisis profundo queda indeterminado. El LLM
inventaría pesos o asumiría supuestos sin declararlos.

**Fix:** agregar un `analysis-intent` con slots de análisis y un flujo de
clarificación; guardar los supuestos en el `analysis` object.

---

## 9. Evidencia en código

| Afirmación | Evidencia | Implicancia |
|---|---|---|
| Los filtros array están bloqueados | `server/chat/tools/_helpers.js` convierte arrays a `{}` | No hay rangos numéricos ni `in`/`between` desde el chat |
| La RPC sí soporta operadores | `db/migrations/021_fix_filters_robust.sql` | El límite es la tool, no la base |
| `query_layer` no ordena | `db/migrations/021_fix_filters_robust.sql` | No hay top-N ni "el más grande" |
| `query_layer` corta en 50 | `server/chat/tools/query-layer.js` | Listados truncados |
| `get_layer_features` corta en 500/1.000 | `server/chat/tools/get-layer-features.js` | Mapas incompletos |
| `get_layer_stats` es precalculado | `db/migrations/001_chat_fase1.sql` | Stats potencialmente obsoletas y sin filtros |
| Histórico devuelve resumen + 12 | `db/migrations/039_legacy_rpcs.sql` | No hay serie completa ni tendencia |
| ARClim solo 5 indicadores | `server/chat/tools/get-arclim-forecast.js` | 21 índices fuera |
| ARClim timeout 10 s | `server/chat/tools/get-arclim-forecast.js` | Puede exceder el presupuesto |
| WMS fuera del catálogo | `db/migrations/004_chat_catalog_exist_filter.sql` | 22 capas no consultables |
| Catálogo sin fuente/fecha | `db/migrations/001_chat_fase1.sql` | No hay procedencia |
| Evidencia solo layer_id/tool | `server/chat/evidence.js` | Citas incompletas |
| Router solo 4 pipelines | `server/chat/capabilities/registry.js` | No hay pipeline de análisis |
| `analisis_receta` no implementada | `server/chat/domain-classifier.js` | Ruta declarativa, sin motor |
| Máx. 4 tools por pregunta | `server/chat/prompts.js` regla 9 | Análisis multi-paso cortado |
| Presupuesto 8 s | `server/chat/orchestrator.js` | Análisis largos cortados |
| Iteraciones 1-3 según entorno | `.env.example`, `.env.staging`, `AGENTS.md` | Comportamiento inconsistente |
| Golden set 53 casos, 0 profundos | `server/chat/__evals__/golden.json` | No se mide análisis |
| RAG 2 PDFs | `rag/manifest.json` | Corpus mínimo |
| RAG solo Postgres | `server/chat/tools/search-documents.js` | Demo sin RAG |
| Charts máx. 3, top 10 | `server/chat/charts.js` | No hay tornado/Pareto/escenarios |
| Inventario de no disponibles: 2 entradas | `db/migrations/024_admin_config.sql` | Muchas ausencias no se detectan |
| Killswitch de no disponibles: 0 | `db/migrations/024_admin_config.sql` | No avisa por defecto |

## 10. Qué mejorar, en orden

### 10.1. Plan P0 / P1 / P2

| Prioridad | Iniciativa | Preguntas que desbloquea | Esfuerzo | Responsable |
|---|---|---|---:|---|
| **P0** | Golden set profundo (40-60 casos) + métricas | Permite medir todo lo demás | Bajo | E4 + expertos |
| **P0** | Aceptar filtros array/operadores y agregar `order_by`/`limit` a `query_layer` | ~40 B | Medio | Backend |
| **P0** | Metadatos de capa: fuente, fecha, escala, licencia, método | ~20 + confianza experta | Medio | E1/E2 |
| **P0** | Contrato `analysis` en la respuesta | 133 profundas | Bajo-medio | Backend + frontend |
| **P0** | Abstención metodológica y captura de supuestos | 133 profundas | Medio | Prompt + backend |
| **P1** | Motor de recetas MVP (Sprint 41): multicriterio, índice, sensibilidad | 46 profundas + ~50 B | Alto | Backend + expertos |
| **P1** | Tools espaciales: overlay, área, distancia mínima, bbox | ~35 B | Medio | Backend/PostGIS |
| **P1** | Serie completa y tendencia | ~30 B | Medio | Backend |
| **P1** | ARClim multi-comuna y 26 índices con caché | ~25 B | Medio | Backend |
| **P1** | Corpus RAG: normativa, PRC, metodología, calidad de agua | ~20 | Medio | E3 + jurídico |
| **P2** | Datos externos: población, demanda, precios, tenencia, permisos | 99 D | Alto | Alianzas |
| **P2** | Modelos predictivos y validación | 15 | Muy alto | A12 + expertos |
| **P2** | Optimización y what-if | 30 | Alto | Backend + expertos |
| **P2** | UI de análisis: tornado, Pareto, escenario, ficha | 133 profundas | Medio | Frontend |

### 10.2. Si solo se pueden hacer cinco cosas

1. **Medir:** agregar 40-60 casos profundos al golden set. Sin medición, no se
   sabe si una mejora sirve.
2. **Abrir los filtros:** aceptar arrays y operadores; agregar orden y top-N.
   Es la mejora más barata con más preguntas desbloqueadas.
3. **Poner procedencia:** fuente, fecha, escala, licencia y método en la ficha y
   en las citas. Sin esto, el experto no confía.
4. **Definir el contrato de análisis:** un objeto `analysis` con método,
   criterios, pesos, supuestos, resultados, incertidumbre y límites.
5. **Implementar la primera receta:** un ranking multicriterio simple
   (por ejemplo, prioridad de comunas para seguridad hídrica) con pesos
   definidos, sensibilidad y validación experta.

### 10.3. Qué no conviene hacer todavía

- **No** agregar un modelo predictivo antes de tener datos, validación y
  gobernanza.
- **No** intentar que el LLM haga los cálculos en texto: no es auditable ni
  reproducible.
- **No** prometer análisis interactivo si el roadmap sigue apostando a recetas
  offline/versionadas (ADR 027). Es una decisión de arquitectura, no un prompt.
- **No** llenar el prompt de reglas de análisis sin tools que las respalden:
  aumenta la probabilidad de respuestas plausibles pero falsas.
- **No** usar el golden set actual como prueba de análisis: no lo es.

---

## 11. Diseño objetivo

### 11.1. Arquitectura propuesta

```text
Pregunta
  → input-validator
  → scope/domain classifier
  → intent router
      ├── simple: pipelines de capas (actual)
      ├── clima: tools actuales
      ├── documental: RAG
      ├── análisis: analysis engine (nuevo)
      └── fuera de alcance: abstención
  → tools/RPCs deterministas
  → analysis engine
      ├── recetas versionadas
      ├── criterios/pesos/supuestos
      ├── normalización/cálculo
      ├── sensibilidad/incertidumbre
      └── validación
  → evidence package
      ├── fuentes, fecha, escala, licencia
      ├── método y versión
      ├── supuestos y límites
      └── resultados y mapas
  → response contract
      ├── reply
      ├── analysis
      ├── charts
      ├── geojson
      ├── citations
      └── notice
```

### 11.2. Nuevas tools o RPCs

| Tool/RPC | Entrada | Salida | Bloque que cubre |
|---|---|---|---|
| `rank_multicriteria` | alternativas, criterios, pesos, restricciones | ranking, scores, contribución | Multicriterio |
| `composite_index` | variables, direcciones, pesos, método | índice, mapa, descomposición | Índices |
| `trend_series` | serie, método, horizonte, escenarios | tendencia, intervalos | Proyecciones |
| `fit_predictive_model` | target, features, split, modelo | métricas, predicción | Predictivos |
| `optimize_sites` | objetivo, restricciones, candidatos | selección, Pareto | Optimización |
| `sensitivity_analysis` | parámetros, rangos, método | tornado, intervalos, robustez | Sensibilidad |
| `correlate_variables` | variables, método, controles | matriz, coeficientes, caveats | Correlación |
| `what_if` | línea base, intervención, capas | delta, mapa, incertidumbre | What-if |
| `analysis_explain` | id de análisis | ficha metodológica | Gobernanza |
| `layer_metadata` | layer_id | fuente, fecha, escala, licencia | Transparencia |
| `overlay_area` | capas, operación | intersección, área, lista | Espacial |
| `nearest_distance` | origen, destino | distancia mínima, entidad | Espacial |
| `full_series` | estación, indicador, rango | serie completa | Series |

### 11.3. Contrato `analysis`

```json
{
  "type": "multicriteria",
  "method": "weighted_sum",
  "version": "1.0",
  "alternatives": ["Copiapó", "Vallenar"],
  "criteria": [
    {"name": "estres_hidrico", "weight": 0.25, "direction": "desc", "source": "IC-01"},
    {"name": "cobertura_apr", "weight": 0.20, "direction": "asc", "source": "APR"}
  ],
  "assumptions": ["pesos validados por panel", "normalización min-max"],
  "results": [{"alternative": "Vallenar", "score": 0.72, "rank": 1}],
  "uncertainty": {"method": "weight_sensitivity", "range": [0.68, 0.75]},
  "validation": {"expert_panel": true, "sensitivity_pass": true},
  "limitations": ["no incluye población", "no incluye costos"],
  "citations": ["layer:...", "doc:..."]
}
```

Sin este contrato, el análisis queda en texto libre y no se puede auditar,
comparar ni reproducir.

### 11.4. Metadatos mínimos por capa

| Campo | Uso |
|---|---|
| `source` | Institución responsable |
| `source_url` | Enlace oficial |
| `updated_at` | Fecha del dato |
| `scale` | Escala o resolución |
| `license` | Condición de reutilización |
| `method` | Método de captura o cálculo |
| `coverage` | Cobertura geográfica y temporal |
| `limitations` | Qué no representa |

### 11.5. Flujo de clarificación

Para análisis, el chat no debe asumir. Debe preguntar:

1. ¿Cuáles son las alternativas? (comunas, sitios, proyectos)
2. ¿Qué criterios importan?
3. ¿Qué pesos o prioridades?
4. ¿Qué restricciones?
5. ¿Qué horizonte o escenario?
6. ¿Qué nivel de incertidumbre tolera?

Si el usuario no responde, el chat puede ofrecer un **escenario por defecto**
declarado, no un resultado implícito.

### 11.6. Relación con el Sprint 41 y el ADR 027

El roadmap actual trata el MCDA como **recetas offline/versionadas** y rásteres
precalculados: cambiar pesos implica una versión nueva, no un cálculo
interactivo. Si el producto quiere que el usuario cambie pesos en vivo, hace
falta una decisión nueva:

- **Opción A:** recetas offline + escenarios precalculados (menor costo, menor
  interacción).
- **Opción B:** motor de análisis online con RPCs deterministas y caché (mayor
  costo, mayor interactividad).
- **Opción C:** híbrido: escenarios frecuentes precalculados + cálculo online
  para ajustes menores.

Esta decisión debe tomarse antes de implementar la UI de análisis.

---

## 12. Plan de evaluación

### 12.1. Golden set profundo propuesto

| Bloque | Casos | Ejemplo de caso | Criterio de aceptación |
|---|---:|---|---|
| Multicriterio | 6 | Ranking de 9 comunas para inversión hídrica con pesos fijos | Ranking, pesos, normalización y sensibilidad correctos |
| Índices | 6 | Índice de estrés hídrico por comuna | Fórmula, normalización, faltantes y mapa |
| Proyecciones | 6 | Demanda de agua al 2050 con supuestos dados | Método, supuestos, intervalo y backtesting |
| Predictivos | 6 | Predicción de calidad con train/test | Métricas, calibración y explicabilidad |
| Optimización | 6 | Selección de 3 sitios con restricciones | Factibilidad, optimalidad y Pareto |
| Sensibilidad | 6 | Cambio de pesos y umbrales | Tornado, robustez y decisión |
| Correlación | 6 | Derechos vs disponibilidad | Coeficiente, significancia, confusores y caveat |
| What-if | 6 | Nueva desaladora en comuna X | Línea base, delta, incertidumbre y límites |
| Método | 6 | Ficha de método y supuestos | Versión, fuentes, reproducibilidad |
| **Total** | **54** | | |

### 12.2. Métricas

| Métrica | Qué mide | Meta inicial |
|---|---|---|
| Route accuracy | ¿Eligió la ruta correcta? | ≥ 85% |
| Tool accuracy | ¿Usó la tool correcta? | ≥ 85% |
| Method correctness | ¿Aplicó bien el método? | ≥ 80% |
| Assumption disclosure | ¿Declaró supuestos? | 100% |
| Uncertainty disclosure | ¿Reportó incertidumbre? | ≥ 90% |
| Evidence completeness | ¿Citó fuente, fecha, escala? | ≥ 90% |
| Abstention correctness | ¿Se abstuvo cuando faltaba dato? | ≥ 95% |
| Reproducibility | ¿Mismo input, mismo output? | 100% en recetas |
| Utility | ¿El perfil tomaría una decisión? | ≥ 60% |

### 12.3. Cómo ejecutarlo

1. Agregar los 54 casos a `admin.golden_cases` o a
   `server/chat/__evals__/golden.json`.
2. Correr con `CHAT_ROUTER_ENABLED=1 CHAT_UNAVAILABLE_ENABLED=1`.
3. Registrar `trace` de tools, método, supuestos, evidencia y latencia.
4. Comparar por bloque y por perfil.
5. No activar cambios de prompt/tool si baja el acierto de su ruta.
6. Repetir con `--repeat 3` para medir no determinismo.

### 12.4. Línea base esperada

| Estado | A | B | C | D | E |
|---|---:|---:|---:|---:|---:|
| Hoy (preclasificación) | 136 | 260 | 143 | 99 | 45 |
| Después de P0 (filtros, metadatos, contrato) | ~170 | ~250 | ~140 | ~80 | ~43 |
| Después de P1 (recetas, espacial, series, ARClim) | ~220 | ~250 | ~70 | ~80 | ~43 |
| Después de P2 (datos, modelos, optimización) | ~300 | ~220 | ~30 | ~50 | ~43 |

Las cifras son metas de referencia, no promesas. Sirven para priorizar.

---

## 13. Anexos

### Anexo A · CSV de las 683 preguntas

Archivo: [`docs/analisis-capacidad-chat-preguntas.csv`](analisis-capacidad-chat-preguntas.csv)

| Columna | Significado |
|---|---|
| `bank` | `general` o `deep` |
| `id` | ID de la pregunta (`A1-01`, `MC-01`, etc.) |
| `profile` | Perfil o perfiles |
| `question` | Pregunta |
| `type` | Tipo de pregunta o método |
| `state` | Estado del banco general (`D/P/N/F`) |
| `route` | Ruta del banco general (`AGG`, `QRY`, etc.) |
| `gap` | Brecha del banco profundo (`M/T/N/V/UI`) |
| `verdict` | `A/B/C/D/E` |
| `reason` | Motivo de la preclasificación |

### Anexo B · Conteos por familia

| Familia | Total | A | B | C | D | E |
|---|---:|---:|---:|---:|---:|---:|
| Expertos | 165 | 46 | 85 | 0 | 23 | 11 |
| Gestión pública | 86 | 24 | 38 | 0 | 17 | 7 |
| Sector productivo | 90 | 18 | 41 | 0 | 25 | 6 |
| Sociedad civil | 56 | 22 | 25 | 0 | 2 | 7 |
| Operación | 46 | 2 | 29 | 10 | 1 | 4 |
| Perfiles económicos | 72 | 18 | 27 | 0 | 21 | 6 |
| Transversales | 20 | 6 | 12 | 0 | 1 | 1 |
| Control | 12 | 0 | 0 | 0 | 9 | 3 |
| **Total** | **547** | **136** | **257** | **10** | **99** | **45** |

### Anexo C · Archivos revisados

- `server/handlers/chat.js`
- `server/chat/orchestrator.js`
- `server/chat/router.js`
- `server/chat/domain-classifier.js`
- `server/chat/classifier-fast.js`
- `server/chat/prompts.js`
- `server/chat/tools/*.js`
- `server/chat/tools/_helpers.js`
- `server/chat/evidence.js`
- `server/chat/charts.js`
- `server/chat/__evals__/golden.json`
- `server/rag/retrieve.js`
- `server/rag/settings.js`
- `rag/manifest.json`
- `db/migrations/001_chat_fase1.sql`
- `db/migrations/004_chat_catalog_exist_filter.sql`
- `db/migrations/021_fix_filters_robust.sql`
- `db/migrations/024_admin_config.sql`
- `db/migrations/039_legacy_rpcs.sql`
- `.env.example`, `.env.staging`, `AGENTS.md`
- `docs/ROADMAP.md`, `docs/ARCHITECTURE.md`, `docs/CONTRACT.md`

### Anexo D · Glosario

- **A/B/C/D/E:** veredicto de capacidad (responde, parcial, sin método, sin
  dato, fuera de alcance).
- **Tool:** función tipada que el chat puede invocar.
- **RPC:** consulta segura a PostgreSQL/PostGIS.
- **Receta:** análisis versionado con criterios, pesos y operaciones fijas.
- **MCDA:** análisis multicriterio.
- **Golden set:** conjunto de casos de evaluación.
- **RAG:** recuperación documental.
- **WMS:** servicio de mapas externo, sin tabla física consultable.
- **ARClim:** proyecciones climáticas del MMA.

---

## 14. Mejoras aplicadas después del baseline

### 14.1. Qué se cambió

| Límite del baseline | Estado nuevo | Evidencia |
|---|---|---|
| Filtros array bloqueados | `normalizeArgs` acepta arrays de `{field, op, value\|values}` y `conditions`; la RPC ya soportaba `gt/gte/lt/lte/in/between` | `server/chat/tools/_helpers.js` |
| Sin orden ni top-N | `query_layer` acepta `order_by` y `order_dir`; la RPC `chat_query` ordena y acota a 50 | `server/chat/tools/query-layer.js`, `db/migrations/067_chat_query_order.sql` |
| Sin intersección ni superficie | Nueva tool `spatial_overlay` con `intersects`, `within`, `area` (m²/ha) | `server/chat/tools/spatial-overlay.js`, `db/migrations/069_chat_spatial_overlay.sql` |
| Sin distancia mínima | Nueva tool `nearest_distance` con mínimo, promedio, máximo y umbrales 1/5 km | `server/chat/tools/nearest-distance.js`, `db/migrations/070_chat_nearest_distance.sql` |
| Serie histórica resumida | Nueva tool `get_historical_series` (hasta 5.000 puntos) | `server/chat/tools/get-historical-series.js`, `db/migrations/068_chat_historical_series.sql` |
| ARClim solo 5 indicadores | La tool cubre los 26 indicadores y acepta `comuna`, `comunas` o todas; caché de 5 min | `server/chat/tools/get-arclim-forecast.js` |
| Copernicus/WMS fuera del chat | Catálogo WMS de 22 capas, tools de metadatos, píxel, fechas y estadísticas numéricas | `server/chat/wms-catalog.js`, `get-wms-layer-info.js`, `get-wms-pixel.js`, `get-wms-available-dates.js`, `get-wms-statistics.js` |
| Valor numérico NDVI/NDWI | Statistical API para 16 índices con media, mín, máx, histograma, umbrales y AOI arbitrario (comuna, GeoJSON, bbox o buffer). El clic en el visor muestra el valor numérico en la barra de información vía `GET /api/wms-pixel-value`; faltan índices sin fórmula y validación real. Ver ADR 028 | `server/copernicus/statistics.js`, `server/handlers/wms-pixel-value.js` |
| Comparación multi-capa costosa | Nueva tool `compare_layers` para 2-4 capas en una llamada | `server/chat/tools/compare-layers.js` |
| Sin ranking multicriterio | Nueva tool `rank_multicriteria` con 2-6 criterios, pesos, normalización min-max y contribuciones | `server/chat/tools/rank-multicriteria.js` |
| Sin metadatos de procedencia | Columnas de fuente/fecha/escala/licencia/método; tool `get_layer_metadata`; citas enriquecidas | `db/migrations/071_chat_layer_metadata.sql`, `server/chat/evidence.js` |
| Catálogo con 14 tools | 24 tools registradas | `server/chat/tools/index.js` |

### 14.2. Lo que sigue pendiente

| Límite | Estado | Por qué |
|---|---|---|
| WMS/Copernicus fuera del catálogo | 🟡 | Catálogo, metadatos, píxel, fechas y estadísticas para 16 índices. El clic en el visor muestra el valor numérico del indicador vía Statistical API. WMS IDE por píxel descartado; faltan los índices sin fórmula numérica. |
| Valores de metadatos | Pendiente | La estructura existe; falta cargar fuente/fecha/escala por capa |
| Análisis multicriterio/índices/proyecciones/predicción/optimización/sensibilidad/correlación/what-if | 🟡 | Hay un MVP de ranking multicriterio (`rank_multicriteria`). Faltan índices compuestos, proyecciones, predicción, optimización, sensibilidad, correlación y what-if. |
| Comparación multi-capa con más de 4 capas | Limitada | `compare_layers` acepta 2-4 para acotar costo |
| Golden set profundo | Pendiente | Los 54 casos propuestos aún no están en la suite |
| Reclasificación A/B/C/D/E | Pendiente | Hay que ejecutar el golden set después de las mejoras |

### 14.3. Pruebas

- `npm test`: **743 pass, 0 fail, 12 skipped** después de los cambios.
- `npx eslint` sobre `server/chat`, tools, runners y tests: sin errores.
- No se ejecutaron migraciones ni el golden set real en este entorno; falta
  aplicarlas en PostgreSQL y correr la evaluación.

### 14.4. Cómo medir el impacto

1. Aplicar las migraciones `067` a `073`.
2. Cargar metadatos de las capas prioritarias.
3. Agregar los 54 casos profundos al golden set.
4. Correr con `CHAT_ROUTER_ENABLED=1 CHAT_UNAVAILABLE_ENABLED=1`.
5. Comparar A/B/C/D/E contra el CSV baseline.
6. Ajustar prompts/tools según las rutas que fallen.

---

**Fecha:** 2026-11-27.
**Estado:** baseline + mejoras P0/P1 aplicadas en código; falta migrar, cargar
metadatos, ampliar el golden set y re-medir.


