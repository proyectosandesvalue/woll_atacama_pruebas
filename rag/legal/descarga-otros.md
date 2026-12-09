# Descarga y carga — normativa de otros (biodiversidad y áreas protegidas)

> **Fuente:** BCN Ley Chile.
> **Listado curado:** `rag/legal/otros.json`.
> **Estado:** 4 normas descargadas e ingresadas al RAG el 2026-12-08.
> **Resultado:** 4/4 `ready`, 339 chunks nuevos.
> **Cobertura:** capas `bienes_nacionales_protegidos` y `sistema_areas_protegidas`.

## Normas cargadas

- [x] **Ley 21.600, crea el SBAP y el Sistema Nacional de Áreas Protegidas** — ID `1195666` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1195666) — `ley-21600-sbap.pdf`
- [x] **Ley 20.417, crea el MMA, el SEA y la SMA** — ID `1010459` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1010459) — `ley-20417-mma.pdf`
- [x] **DL 1.939 de 1977, bienes del Estado** — ID `6778` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=6778) — `dl-1939-bienes-estado.pdf`
- [x] **Ley 19.473, caza y protección de la fauna silvestre** — ID `30840` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=30840) — `ley-19473-caza.pdf`

| Norma | Páginas | Chunks | Versión usada |
|---|---:|---:|---|
| Ley 21.600 | 55 | 131 | Vigente al 01-11-2026 |
| Ley 20.417 | 51 | 121 | Vigente al 06-09-2023 |
| DL 1.939 | 25 | 61 | Vigente al 12-12-2024 |
| Ley 19.473 | 11 | 26 | Vigente al 06-09-2023 |

## Capas y lectura

| Capa | Qué aporta | Norma principal |
|---|---|---|
| `bienes_nacionales_protegidos` | 6 bienes: Desierto Florido, Morro-Desembocadura Río Copiapó, Quebrada Leones, Isla Grande, Granito Orbicular y Cerro Montevideo-La Ballena | DL 1.939 y actos administrativos de cada bien |
| `sistema_areas_protegidas` | 5 unidades: 4 Parques Nacionales y 1 Reserva Nacional | Ley 21.600 (SBAP y SNAP) |

Los WMS `wms_ide_minagri` y `wms_ide_ciren_agroindustrias` son servicios externos de turismo y agroindustria; no requieren normativa propia.

## Transversales ya cargadas

- **Ley 19.300** y **D.S. 40/2012**: evaluación ambiental y SEIA.
- **Ley 21.455**: cambio climático y conservación de ecosistemas.
- **Ley 21.202**: humedales urbanos.
- **Ley 20.283**: bosque nativo y formaciones xerofíticas.
- **Ley 21.744**: Servicio Nacional Forestal.
- **Ley 21.364**: gestión del riesgo de desastres.

## Brechas y decisiones

- **Ley 18.362 (SNASPE):** fue derogada por la Ley 21.600 el 06-09-2023. No se carga como norma vigente; queda como referencia histórica.
- **Reglamento del SNAP:** sigue en consulta pública; no hay texto final publicado.
- **D.S. 10/2026:** reglamento específico del registro público de sanciones del SBAP; la Ley 21.600 ya cubre el marco general, así que no se carga.
- **Ley 19.833:** modifica el DL 1.939; el texto vigente del DL 1.939 ya incorpora sus cambios.
- La capa del SNAP conserva las categorías antiguas (Parque Nacional, Reserva Nacional); la Ley 21.600 explica la transición al nuevo sistema.
- No hay documentos de áreas protegidas en `/Descargas/Atacama`; el único PDF local relacionado con "áreas de restricción" es una resolución de agua y no pertenece a esta dimensión.

## Cómo se cargó

1. Se validó `rag/legal/otros.json` con `scripts/ingest-bcn.mjs --dry-run --list`.
2. Se descargaron las 4 normas desde BCN.
3. Se copiaron a `rag/inbox/legal/otros/`.
4. Se agregaron al manifiesto y se encolaron 4 jobs `ingest`.
5. Resultado: 4/4 `ready`, 339 chunks nuevos; corpus total 144 documentos y
   8.800 chunks.

> Los textos legales están fuera del derecho de autor; la edición, metadatos y
> compilación de BCN están bajo CC BY-NC-ND 4.0. La plataforma es pública y sin
> cobro; para el corpus completo o uso comercial, solicitar autorización a la BCN.
