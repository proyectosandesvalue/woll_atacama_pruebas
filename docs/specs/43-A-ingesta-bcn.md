# Spec 43-A — Ingesta de normativa BCN al RAG

| Campo | Valor |
|---|---|
| Sprint (ROADMAP) | 43-A |
| Estado de la spec | EN EJECUCIÓN |
| Tamaño | Mediano |
| Duración estimada | 12-16 h (fase 1: agua) |
| Dependencias | 17 (RAG), 18-D (search_documents), 41-A, 42-A |
| Última revisión | 2026-12-04 |

## 1. Objetivo y contexto

Integrar al RAG las normas vigentes de la Biblioteca del Congreso Nacional (BCN Ley Chile) que explican las capas del visor, comenzando por la dimensión **agua**. El chat debe poder citar norma y artículo sin llamar a BCN en cada pregunta: la API se usa para ingestar y sincronizar; la fuente de verdad para responder es PostgreSQL (`rag.documents` / `rag.chunks`).

Esta fase agrega el soporte de archivos de texto al pipeline RAG (hoy solo PDF), un listado curado de normas de agua mapeado a las capas existentes y un ingester BCN con modos `--dry-run`, `--fetch` y `--publish`. La API Key de BCN y la revisión de términos/licencia son condiciones para la publicación, no para el desarrollo.

## 2. Alcance

**Dentro**
- Pipeline RAG: aceptar `.pdf`, `.md`, `.txt` y `.html`; conservar el chunker legal (`Artículo`, `Título`, `Capítulo`).
- Listado curado `rag/legal/norms.json` para la dimensión agua, con IDs BCN verificados y consultas para los pendientes.
- Listado curado `rag/legal/agricultura.json` para la dimensión agricultura, alineado a las capas de `js/config/agricultura.js`, y checklist manual `rag/legal/descarga-agricultura.md`.
- Ingester `scripts/ingest-bcn.mjs`: validación, `--dry-run`, `--fetch`, `--publish`, `--only`, `--limit`, `--list`, rate limit y backoff.
- Texto normalizado en `rag/inbox/legal/<slug>.txt` y metadatos en `rag/legal/index.json`.
- Entradas del manifiesto RAG con `publisher=BCN`, `source_url`, `license`, `published_at`, `tags`, `copyright_cleared`.
- Tests puros para extracción de texto, normalización BCN y validación del listado.

**Fuera**
- Versiones históricas de las normas: se guarda solo la versión vigente.
- Tabla estructurada `ingest.legal_norms` y consultas por vigencia/tipo (fase posterior).
- Tool específica `search_legal`: en esta fase se usa `search_documents`; la tool dedicada queda para 43-A.5.
- Planes reguladores (43-B), zonificación (43-C), receta `normativa_predio` (43-D).
- Otras dimensiones (agricultura, minería, energía, etc.).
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

**Estado en VPS (2026-12-04):** imágenes `woll/api` y `woll/rag-worker` reconstruidas; `rag-worker` recreado con el extractor de texto; `scripts/ingest-bcn.mjs --dry-run` validado dentro del contenedor API. Falta `BCN_SECRET` para `--fetch`/`--publish`.

**Agricultura (43-A.7, 2026-12-06):** listado de 20 normas en `rag/legal/agricultura.json`, alineado a `viveros_sag`, catastro frutícola, plantas de embalaje, cámaras de frío, suelo, canales y satélite. Incluye 5 normas transversales que se reutilizan desde la lista de agua (`cross_refs`) y 4 fichas por confirmar al abrir BCN. La descarga es manual mientras la autorización de uso siga pendiente.

## 7. Tests requeridos

- `server/rag/__tests__/extract.test.js`: texto plano, Markdown, HTML, vacío.
- `server/rag/__tests__/pipeline.test.js`: extensiones permitidas.
- `server/rag/__tests__/text.test.js`: dry-run de un texto legal y chunks.
- `scripts/__tests__/bcn-legal.test.js`: listado, JSON, XML, búsqueda, manifiesto y fechas.
- Manual: `node scripts/ingest-bcn.mjs --dry-run`; con clave, `--fetch --only codigo-de-aguas` y `--publish`.
- Golden set: preguntas de cauces, glaciares, calidad de aguas y saneamiento con cita.

## 8. Seguridad y procedencia

- `BCN_SECRET` solo en `.env`/servidor; no se imprime ni se escribe en el índice.
- Límite de cuota, backoff y `User-Agent` identificable.
- El texto se marca `untrusted`; el prompt ignora instrucciones embebidas.
- Se guarda `source_url`, `license` y `copyright_cleared`; sin licencia clara no se publica.
- No se guardan datos personales ni consultas del chat.
- El texto completo no se redistribuye en la UI; el chat cita pasajes.

## 9. Preguntas abiertas

| # | Pregunta | Default | ¿Bloquea? |
|---|---|---|---|
| R1 | ¿API legacy `/servicio/` o nueva `/api/v1`? | legacy con `secret`; ajustar con la clave | sí para fetch real |
| R2 | ¿Los términos de BCN permiten almacenar el texto para RAG? | sí, uso con atribución; revisar antes de publicar | sí para publish |
| R3 | ¿Solo versión vigente? | sí (aprobado) | no |
| R4 | ¿Se agregan normas secundarias por cuenca? | segunda etapa | no |
| R5 | ¿Tool dedicada o `search_documents` con filtro? | filtro primero; tool después | no |

## 10. Riesgos, reversión y documentación

- **Riesgo:** la API cambia de forma o de auth. Mitigación: normalizadores tolerantes, `--dry-run`, índice sidecar y logs claros.
- **Riesgo:** se publica texto sin licencia clara. Mitigación: `license_cleared` y `copyright_cleared`; el publicador se niega si falta.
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
