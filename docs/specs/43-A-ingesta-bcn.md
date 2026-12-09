# Spec 43-A — Ingesta de normativa BCN al RAG

| Campo | Valor |
|---|---|
| Sprint (ROADMAP) | 43-A |
| Estado de la spec | EN EJECUCIÓN |
| Tamaño | Mediano |
| Duración estimada | 12-16 h (fase 1: agua) |
| Dependencias | 17 (RAG), 18-D (search_documents), 41-A, 42-A |
| Última revisión | 2026-12-06 |

## 1. Objetivo y contexto

Integrar al RAG las normas vigentes de la Biblioteca del Congreso Nacional (BCN Ley Chile) que explican las capas del visor, comenzando por la dimensión **agua**. El chat debe poder citar norma y artículo sin llamar a BCN en cada pregunta: la API se usa para ingestar y sincronizar; la fuente de verdad para responder es PostgreSQL (`rag.documents` / `rag.chunks`).

Esta fase agrega el soporte de archivos de texto al pipeline RAG (hoy solo PDF), un listado curado de normas de agua mapeado a las capas existentes y un ingester BCN con modos `--dry-run`, `--fetch` y `--publish`. La API Key de BCN y la revisión de términos/licencia son condiciones para la publicación, no para el desarrollo.

## 2. Alcance

**Dentro**
- Pipeline RAG: aceptar `.pdf`, `.md`, `.txt` y `.html`; conservar el chunker legal (`Artículo`, `Título`, `Capítulo`).
- Listado curado `rag/legal/norms.json` para la dimensión agua, con IDs BCN verificados y consultas para los pendientes.
- Listado curado `rag/legal/agricultura.json` para la dimensión agricultura, alineado a las capas de `js/config/agricultura.js`, y checklist manual `rag/legal/descarga-agricultura.md`.
- Catálogo `rag/legal/dga-catalogo.json` con el inventario de la página de legislación de la DGA (124 documentos únicos), prioridades de carga y verificación de capa de texto; checklist `rag/legal/descarga-dga.md`.
- Ingester `scripts/ingest-bcn.mjs`: validación, `--dry-run`, `--fetch`, `--publish`, `--only`, `--limit`, `--list`, rate limit y backoff.
- Texto normalizado en `rag/inbox/legal/<slug>.txt` y metadatos en `rag/legal/index.json`.
- Entradas del manifiesto RAG con `publisher=BCN`, `source_url`, `license`, `published_at`, `tags`, `copyright_cleared`.
- Tests puros para extracción de texto, normalización BCN y validación del listado.

**Fuera**
- Versiones históricas de las normas: se guarda solo la versión vigente.
- Tabla estructurada `ingest.legal_norms` y consultas por vigencia/tipo (fase posterior).
- Tool específica `search_legal`: en esta fase se usa `search_documents`; la tool dedicada queda para 43-A.5.
- Planes reguladores (43-B), zonificación (43-C), receta `normativa_predio` (43-D).
- Otras dimensiones fuera de agua y agricultura (minería, energía, riesgos, planificación).
- Asesoría legal o interpretación automática de la norma.

## 3. Reglas del CONTRACT que aplican

| Regla | Implicancia |
|---|---|
| §6.6 / ADR 022 (RAG) | El contenido es `untrusted`; se cita documento, sección y fuente. |
| §6.7 (calidad del chat) | Sin evidencia se abstiene; no inventa artículos ni páginas. |
| Secretos | `BCN_SECRET` solo en el servidor/.env; nunca en frontend, logs ni manifiesto. |
| Procedencia | Cada documento declara `source_url`, `license` y `copyright_cleared`. |
| Privacidad | No se ingieren datos personales; solo normativa pública. |
| Ingesta | La API se consume en scripts/worker, nunca en `api/` por request. |

## 4. Contrato de datos / API

### 4.1 Listado curado — `rag/legal/norms.json`

```json
{
  "version": 1,
  "dimension": "agua",
  "norms": [
    {
      "slug": "codigo-de-aguas",
      "title": "Código de Aguas (DFL N° 1.122, texto vigente)",
      "category": "codigo_aguas",
      "tipo": "Decreto con Fuerza de Ley",
      "numero": "1122",
      "year": 1981,
      "id_norma": 5605,
      "bcn_query": "Código de Aguas",
      "source_url": "https://www.bcn.cl/leychile/navegar?idNorma=5605",
      "published_at": "1981-10-29",
      "tags": ["agua", "codigo-de-aguas"],
      "layers": ["derechos_agua_2025", "cuencas_dga", "acuiferos", "glaciares"],
      "relevance": "Marco general de aguas terrestres y derechos de aprovechamiento.",
      "status": "vigente",
      "verified": true,
      "license_cleared": true
    }
  ]
}
```

- `id_norma` puede ser `null` si se resolverá con `bcn_query`.
- `layers` referencia IDs reales de `js/config/agua.js`.
- `license_cleared` es la compuerta para publicar en el manifiesto.

### 4.2 Archivos y manifiesto

- Texto normalizado: `rag/inbox/legal/<slug>.txt` (ignorado por git).
- Sidecar de control: `rag/legal/index.json` con `id_norma`, `version`, `sha256`, `fetched_at`, `license_cleared`.
- Entrada del manifiesto (`rag/manifest.json`):
  - `file: inbox/legal/<slug>.txt`
  - `publisher: BCN`
  - `source_url: https://www.bcn.cl/leychile/navegar?idNorma=<id>`
  - `license`, `published_at`, `tags` (`normativa`, `bcn`, categoría)
  - `copyright_cleared: true` solo si `license_cleared`.

### 4.3 API BCN

- Base legacy: `https://www.leychile.cl/servicio` (`secret` en query).
- Búsqueda: `/61/?cadena=<consulta>&cantidad=10`.
- Norma JSON: `/7.2/?idNorma=<id>`; fallback XML `/7/?idNorma=<id>`.
- Auth: `BCN_SECRET`; modos `query` (default), `header` (`BCN_AUTH_HEADER`) o `bearer`.
- Cuota estándar oficial: 500 solicitudes/24 h. El ingester aplica 1,2 s entre llamadas, reintentos y backoff.
- Solo se guarda la versión vigente; la respuesta se normaliza a texto con encabezados `Artículo N.-`, `Título`, etc.

### 4.4 Fuente DGA y capa de texto

La página `https://dga.mop.gob.cl/legislacion/` es la fuente primaria de la DGA
para agua. Se revisó el 2026-12-06 y se guardó el inventario en
`rag/legal/dga-catalogo.json`:

- 127 enlaces listados, 124 documentos únicos y 3 URLs repetidas.
- Secciones: Leyes (15), Normativa de Aguas (72 únicos) y Circulares (37). La
  Resolución 3.183/2026 aparece en Leyes y Normativa; se cuenta una sola vez.
- Prioridades: `nucleo` (22), `criterio` (42), `procedimiento` (52), `historico`
  (6), `referencia` (1) y `cross_ref` (1, D.S. 40/2012 ya está en `norms.json`).
- ZIP por sección: Leyes `8d2a6fdf605c12c42dc83affdbf86548`; Normativa de Aguas
  `b731304099e75a88f7766ee323e64fb3`; Circulares
  `6c55a1e9a56dbc791a473df82207aa77`.
- **Cinco reglamentos del núcleo no tienen capa de texto**: D.S. 53/2020,
  D.S. 50/2015, D.S. 203/2013, D.S. 14/2012 y D.S. 177/2012. El pipeline los
  rechaza como `needs_ocr`; hay que usar la versión BCN en texto o aplicar OCR
  antes de cargarlos.
- La página mezcla tipos: la sección Leyes incluye una resolución y la
  Constitución. El catálogo deduce el tipo del título y lo marca para revisión.

El catálogo no publica nada por sí solo: es una lista de descarga y priorización.
La carga sigue siendo manual y pasa por el manifiesto RAG.

## 5. Criterios de aceptación

| # | Dado | Cuando | Entonces | Verificación |
|---|---|---|---|---|
| CA-1 | `rag/legal/norms.json` | se valida | sin errores, slugs únicos, capas y licencia declaradas | test |
| CA-2 | un `.md`/`.txt`/`.html` en el manifiesto | se ingesta en dry-run | genera chunks y `pageCount=1` | test |
| CA-3 | un PDF existente | se ingesta | sigue funcionando igual | test |
| CA-4 | `BCN_SECRET` válido y una norma | `--fetch --only <slug>` | descarga texto vigente, escribe `.txt` e índice | manual |
| CA-5 | una respuesta 401/429/5xx | se reintenta | error claro, sin exponer la clave, y backoff | manual/test |
| CA-6 | `license_cleared=false` | `--publish` | no se agrega al manifiesto; se informa | test/manual |
| CA-7 | una norma publicada | se consulta el chat | cita norma/artículo y no inventa | golden set |
| CA-8 | una norma cambia | se reingesta | nueva versión reemplaza a la anterior; la vieja queda `superseded` | integración |
| CA-9 | `rag/legal/dga-catalogo.json` | se valida | 124 documentos únicos, slugs y URLs sin duplicados, 22 en el núcleo y 5 escaneos marcados | test |
| CA-10 | `rag/legal/norms.json` | se valida | 39 normas, sin `idNorma` duplicados y con el D.S. 50/2020 corregido | test |

## 6. Plan por sub-sprint

| Tramo | Contenido | Horas | Estado |
|---|---|---|---|
| 43-A.1 | RAG acepta `.md`/`.txt`/`.html`; tests | 3 | ✅ |
| 43-A.2 | Listado curado agua + capas + validación | 4 | ✅ |
| 43-A.3 | Ingester BCN: normalizadores, dry-run, fetch/publish, tests | 6 | 🔶 scaffold |
| 43-A.4 | Fetch real con API Key + ajuste de endpoints/auth | 2 | ⏳ |
| 43-A.5 | Tool `search_legal` o filtro de corpus + prompt | 4 | ⏳ |
| 43-A.6 | Golden set legal + `eval:rag` + cierre | 4 | ⏳ |
| 43-A.7 | Listado agricultura + checklist + cross-refs | 3 | ✅ |
| 43-A.8 | Catálogo DGA + núcleo de agua + detección de escaneos | 3 | ✅ |

**Estado en VPS (2026-12-04):** imágenes `woll/api` y `woll/rag-worker` reconstruidas; `rag-worker` recreado con el extractor de texto; `scripts/ingest-bcn.mjs --dry-run` validado dentro del contenedor API. Falta `BCN_SECRET` para `--fetch`/`--publish`.

**Agricultura (43-A.7, 2026-12-06; ampliado 2026-12-07):** listado de 26 normas en `rag/legal/agricultura.json`, alineado a `viveros_sag`, catastro frutícola, plantas de embalaje, cámaras de frío, suelo, canales y satélite. Incluye 5 normas transversales que se reutilizan desde la lista de agua (`cross_refs`) y 3 fichas por confirmar al abrir BCN. La ampliación del 2026-12-07 agregó el Decreto 602/1977, las resoluciones 6.590/2009, 292/1997, 7.550/2021 y 892/2020, y el Decreto 118/2015 para cubrir calidad, certificación fitosanitaria, inocuidad, residuos y HACCP en exportación. La descarga es manual; los textos legales están fuera del derecho de autor y la edición/metadatos de BCN bajo CC BY-NC-ND 4.0.

**DGA (43-A.8, 2026-12-06):** catálogo de 124 documentos únicos en `rag/legal/dga-catalogo.json`, checklist `rag/legal/descarga-dga.md` y ampliación del listado de agua a 39 normas. Se corrigió el D.S. 50 de servicios sanitarios rurales (es de 2020, no de 2015) y se detectaron cinco reglamentos escaneados que requieren OCR o la versión BCN. El ZIP de Normativa de Aguas supera los 100 MB; conviene bajar por documento si se corta.

**Minería (2026-12-07):** listado `rag/legal/mineria.json` con 11 normas verificadas, alineado a `yacimientos`, `relaves_mineros_sernageomin`, `sonami_mapa_minero`, `distritos_mineros` y las capas de infraestructura minera. Incluye Código de Minería, Ley 18.097, Ley 20.551/21.169, D.S. 248/2007, D.S. 132/2004, Ley 21.649, Ley 21.853, Ley 21.420, Ley 21.770 y Ley 16.744. Se descargaron y cargaron los 11 PDFs: 11/11 `ready`, 1.072 chunks. Las normas transversales (Ley 19.300, D.S. 40/2012, Ley 21.455, Código de Aguas, Ley 21.435, D.S. 90 y D.S. 46) se reutilizan desde agua y no se duplican.

**Energía (2026-12-08):** listado `rag/legal/energia.json` con 19 normas verificadas, alineado a las capas de transmisión, distribución, subestaciones, plantas solares/eólicas/hidro/térmicas, combustibles, terminales marítimos y potenciales. Incluye LGSE (DFL 4/2006), su reglamento (D.S. 327/1997), Ley 20.936, Ley 21.721, Ley 21.804, Ley 21.505, Ley 21.305, Leyes 20.257/20.698, Ley 21.118, D.S. 8/2020, D.S. 160/2009, Ley 18.410, Ley 20.402, D.S. 125/2019, Leyes 21.472/21.833, D.S. 13/2024 y D.S. 594/1999. Se cargaron 20 documentos: 19 normas y el estudio MINENERGÍA 2021 de potenciales. Resultado: 20/20 `ready`, 1.439 chunks. Las transversales se reutilizan desde agua y minería (Ley 21.770).

**Riesgos (2026-12-08):** listado `rag/legal/riesgos.json` con 10 normas verificadas, alineado a `volcanes_activos`, `grandes_terremotos`, `incendios_forestales`, `puntos_criticos_invierno_2024` y `remociones_masa`. Incluye Ley 21.364 (SINAPRED), D.S. 86/2023 (organismos técnicos), D.S. 338/2023 (programa de gestión), D.S. 2.724/2024 (Plan Nacional de Emergencia), Ley 21.744 (SENAF), D.S. 733/1982 (incendios), Ley 16.282 (sismos y catástrofes), Ley 20.304 (embalses y crecidas), D.S. 12/2026 (plan sectorial Agricultura) y D.S. 147/2026 (alertas). Se cargaron las 10 normas: 10/10 `ready`, 384 chunks. Las transversales (Ley 19.300, D.S. 40/2012, Ley 21.455, Código de Aguas, Ley 21.435, D.S. 138/2009 y D.S. 594/1999) se reutilizan y no se duplican.

**Planificación (2026-12-08):** listado `rag/legal/planificacion.json` con 15 normas nacionales y 9 instrumentos locales, alineado a las 14 capas de `js/config/planificacion.js`. Incluye LGUC (DFL 458/1975), OGUC (D.S. 47/1992, texto consolidado MINVU octubre 2026), Leyes 21.078, 20.791, 21.450, 20.958, 21.202, 21.763, 21.798 y 21.284, Decretos 475/1994, 469/2021, 243/2026 y 152/2025, más la Resolución 30/2019 del APRICOST. Los instrumentos locales cubren Caldera, Chañaral, Copiapó, Diego de Almagro, Freirina, Huasco y las enmiendas 2003/2013 de Vallenar. Se cargaron 25 documentos: 25/25 `ready`, 1.963 chunks; corpus total 137 documentos y 8.376 chunks. La OGUC se dividió en dos partes (300 y 281 páginas) por el límite `RAG_MAX_PAGES`; a los chunks de la Parte 2 se les sumó 300 en `page_start/page_end` para conservar la numeración original. Vallenar queda con brecha: el PRC base 1981 y la actualización 2019 están escaneados y requieren OCR. Checklist en `rag/legal/descarga-planificacion.md`.

**Suelo (2026-12-08):** listado `rag/legal/suelo.json` con 3 normas verificadas, alineado a la capa `unidades_geomorfologicas`. Incluye Ley 20.283 (bosque nativo y protección de suelos), Decreto 83/2010 (clasificación de suelos agropecuarios y forestales) y DL 701 (fomento forestal, texto original de 1974). Se cargaron 3 documentos: 3/3 `ready`, 85 chunks; corpus total 140 documentos y 8.461 chunks. El núcleo de suelos agropecuarios (Ley 20.412, D.S. 51/2011 y Decreto 82/2010, este último con la modificación de 2025) ya estaba cargado desde agricultura y se referencia sin duplicar. La Ley 20.417 (MMA/SEA/SMA) y la Ley 21.600 (SBAP) se reservan para `otros`. Brecha: BCN solo tiene el texto original del DL 701; sus modificaciones son leyes separadas y no hay texto consolidado único. Checklist en `rag/legal/descarga-suelo.md`.

**Otros — biodiversidad y áreas protegidas (2026-12-08):** listado `rag/legal/otros.json` con 4 normas verificadas, alineado a `bienes_nacionales_protegidos` (6 bienes) y `sistema_areas_protegidas` (4 Parques Nacionales y 1 Reserva Nacional). Incluye Ley 21.600 (SBAP y SNAP, vigente desde el 01-11-2026), Ley 20.417 (MMA/SEA/SMA), DL 1.939 (bienes del Estado y Bienes Nacionales Protegidos) y Ley 19.473 (caza y fauna silvestre). Se cargaron 4 documentos: 4/4 `ready`, 339 chunks; corpus total 144 documentos y 8.800 chunks. La Ley 18.362 (SNASPE) está derogada por la Ley 21.600 y no se carga. El reglamento del SNAP sigue en consulta pública; el D.S. 10/2026 es un reglamento específico de sanciones. Checklist en `rag/legal/descarga-otros.md`.

**Clima (2026-12-09):** listado `rag/legal/clima.json` con 7 normas verificadas, alineado a las 44 capas climáticas: 10 estaciones en vivo, 7 históricas, 21 indicadores ARClim, 3 Copernicus y 14 zonas de Köppen-Geiger. Incluye Decreto 16/2023 (instrumentos de gestión), Decreto 17/2024 (sistemas de información), Decreto 28/2025 (NDC 2025) y los planes sectoriales de minería (Decreto 24/2025), energía (Decreto 91/2025), silvoagropecuario (Decreto 16/2025) y recursos hídricos (Decreto 183/2026). Se cargaron 7 documentos: 7/7 `ready`, 853 chunks; corpus total 151 documentos y 9.653 chunks. La Ley 21.455 ya estaba cargada desde agua. La ECLP y el Plan Nacional de Adaptación son políticas en actualización; el PARCC Atacama no está en BCN y los planes de biodiversidad, transporte, zona costera y pesca siguen en elaboración. Checklist en `rag/legal/descarga-clima.md`.

## 7. Tests requeridos

- `server/rag/__tests__/extract.test.js`: texto plano, Markdown, HTML, vacío.
- `server/rag/__tests__/pipeline.test.js`: extensiones permitidas.
- `server/rag/__tests__/text.test.js`: dry-run de un texto legal y chunks.
- `scripts/__tests__/bcn-legal.test.js`: listado, JSON, XML, búsqueda, manifiesto y fechas.
- `scripts/__tests__/dga-catalogo.test.js`: inventario DGA, unicidad de slugs/URLs, núcleo, escaneos y consistencia con `norms.json`.
- Manual: `node scripts/ingest-bcn.mjs --dry-run`; con clave, `--fetch --only codigo-de-aguas` y `--publish`.
- Golden set: preguntas de cauces, glaciares, calidad de aguas y saneamiento con cita.

## 8. Seguridad y procedencia

- `BCN_SECRET` solo en `.env`/servidor; no se imprime ni se escribe en el índice.
- Límite de cuota, backoff y `User-Agent` identificable.
- El texto se marca `untrusted`; el prompt ignora instrucciones embebidas.
- Se guarda `source_url`, `license` y `copyright_cleared`; sin licencia clara no se publica.
- **Licencia BCN:** las condiciones de Ley Chile (v1.1) declaran los contenidos de BCN bajo **CC BY-NC-ND 4.0**. Los textos legales, reglamentarios, administrativos y judiciales están fuera del ámbito de protección del derecho de autor; la CC se aplica a metadatos, compilaciones y contenidos complementarios. La API prohíbe la indexación masiva o el almacenamiento persistente de gran escala sin autorización expresa. Para el corpus completo o uso comercial, solicitar autorización a la BCN.
- No se guardan datos personales ni consultas del chat.
- El texto completo no se redistribuye en la UI; el chat cita pasajes.

## 9. Preguntas abiertas

| # | Pregunta | Default | ¿Bloquea? |
|---|---|---|---|
| R1 | ¿API legacy `/servicio/` o nueva `/api/v1`? | legacy con `secret`; ajustar con la clave | sí para fetch real |
| R2 | ¿Los términos de BCN permiten almacenar el texto para RAG? | textos legales fuera de derecho de autor; edición/metadatos BCN CC BY-NC-ND 4.0; para corpus completo, autorización escrita | sí para corpus completo o uso comercial |
| R3 | ¿Solo versión vigente? | sí (aprobado) | no |
| R4 | ¿Se agregan normas secundarias por cuenca? | segunda etapa | no |
| R5 | ¿Tool dedicada o `search_documents` con filtro? | filtro primero; tool después | no |
| R6 | ¿Se aplica OCR a los cinco reglamentos escaneados de la DGA? | usar la versión BCN en texto; OCR solo si no hay alternativa | no para el catálogo, sí para cargarlos |

## 10. Riesgos, reversión y documentación

- **Riesgo:** la API cambia de forma o de auth. Mitigación: normalizadores tolerantes, `--dry-run`, índice sidecar y logs claros.
- **Riesgo:** se publica texto sin licencia clara. Mitigación: `license_cleared` y `copyright_cleared`; el publicador se niega si falta. En BCN, distinguir texto legal (fuera de derecho de autor) de la edición/metadatos (CC BY-NC-ND 4.0) y no asumir uso comercial sin autorización.
- **Riesgo:** se cargan PDFs escaneados y el chat queda sin texto. Mitigación: el catálogo marca `text_layer=false` y el pipeline responde `needs_ocr`; no se inventa contenido.
- **Reversión:** quitar entradas del manifiesto por `slug`; los `.txt` viven en `rag/inbox/` (ignorado) y no hay cambios de schema.
- **Documentación:** esta spec, `docs/specs/17-ingesta-rag.md` (soporte de texto), `docs/RETENTION.md`, `CHANGELOG.md`, `ROADMAP.md`.

## 11. Puntos de integración

- `search_documents` (18-D): prompt documental ya menciona normativa; el corpus legal lo activa.
- `docs/specs/18-retrieval-rag-chat.md`: casos `doc-normativa-cauces`, `abstencion-normativa-litio`, `mix-desaladoras-normativa`.
- Sprint 43-B/C/D: planes reguladores y zonificación.
- `docs/help/` y panel RAG: sin cambios en esta fase.

## 12. Cierre

- Horas reales: pendiente.
- Desvíos: pendiente.
- Lecciones: pendiente.
