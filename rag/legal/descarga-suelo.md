# Descarga y carga — normativa de suelos

> **Fuente:** BCN Ley Chile.
> **Listado curado:** `rag/legal/suelo.json`.
> **Estado:** 3 normas descargadas e ingresadas al RAG el 2026-12-08.
> **Resultado:** 3/3 `ready`, 85 chunks nuevos.
> **Cobertura:** capa `unidades_geomorfologicas` y normas de bosque nativo,
> clasificación de suelos y fomento forestal.

## Normas cargadas

- [x] **Ley 20.283, Recuperación del Bosque Nativo y Fomento Forestal** — ID `274894` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=274894) — `ley-20283-bosque-nativo.pdf`
- [x] **Decreto 83 de 2010, clasificación de suelos agropecuarios y forestales** — ID `1019962` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1019962) — `decreto-83-2010-suelos.pdf`
- [x] **DL 701 de 1974, fomento forestal y régimen de los terrenos forestales** — ID `6294` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=6294) — `dl-701-fomento-forestal.pdf`

| Norma | Páginas | Chunks | Versión usada |
|---|---:|---:|---|
| Ley 20.283 | 22 | 55 | Vigente al 29-09-2025 |
| Decreto 83/2010 | 5 | 9 | Vigente al 09-01-2016 |
| DL 701 | 9 | 21 | Texto original de 1974 |

## Normas ya cargadas que se reutilizan

- **Ley 20.412** y **D.S. 51/2011**: sistema de incentivos para la sustentabilidad
  agroambiental de los suelos agropecuarios.
- **Decreto 82/2010**: reglamento de suelos, aguas y humedales; su texto vigente
  incluye la modificación del Decreto 1/2025.
- **Ley 19.300** y **D.S. 40/2012**: evaluación ambiental y SEIA.
- **Ley 21.455**: cambio climático.
- **Código de Aguas** y **Ley 21.435**: cauces, riberas y obras hidráulicas.
- **Ley 21.202**: humedales urbanos.
- **Ley 21.364**: gestión del riesgo de desastres.
- **D.S. 248/2007** y **Ley 20.551**: relaves y cierre de faenas mineras.
- **Ley 21.744**: Servicio Nacional Forestal.

## Capa y lectura

| Capa | Qué aporta | Norma principal |
|---|---|---|
| `unidades_geomorfologicas` | 21 registros y 12 unidades: Cordillera de la Costa, Cordillera Andina, Farellón costero, Pampa, Pediplanos, Planicie marina, Precordillera de Domeyko, entre otras | Ley 20.283, Decreto 83/2010 y DL 701 |

La capa es una cobertura geomorfológica, no un instrumento normativo. Las normas
cargan el marco de protección de suelos, bosque nativo y clasificación de suelos.

## Brechas y decisiones

- **DL 701:** BCN solo tiene el texto original de 1974. Las modificaciones son
  leyes separadas y no existe un texto consolidado único en la fuente. Se cargó
  como base histórica, no como texto refundido; para montos o incentivos
  vigentes hay que revisar las leyes modificatorias.
- **Ley 20.417 (MMA/SEA/SMA):** se reserva para la dimensión `otros`, que contiene
  el marco ambiental institucional y las capas de áreas protegidas.
- **Ley 21.600 (SBAP):** se reserva para `otros`, porque ahí están las capas
  `bienes_nacionales_protegidos` y `sistema_areas_protegidas`.
- **DFL 235/1999:** sistema de incentivos para suelos degradados anterior a la
  Ley 20.412; no se carga para no duplicar el sistema vigente.
- **Decreto 1/2025 y Decreto 35/2016:** ya están incorporados en los textos
  vigentes del Decreto 82/2010 y del Decreto 83/2010.
- No hay documentos de suelo o bosque en `/Descargas/Atacama`; la única norma
  local de suelos, la Ley 20.412, ya estaba cargada.

## Cómo se cargó

1. Se validó `rag/legal/suelo.json` con `scripts/ingest-bcn.mjs --dry-run --list`.
2. Se descargaron las 3 normas desde BCN.
3. Se copiaron a `rag/inbox/legal/suelo/`.
4. Se agregaron al manifiesto y se encolaron 3 jobs `ingest`.
5. Resultado: 3/3 `ready`, 85 chunks nuevos; corpus total 140 documentos y
   8.461 chunks.

> Los textos legales están fuera del derecho de autor; la edición, metadatos y
> compilación de BCN están bajo CC BY-NC-ND 4.0. La plataforma es pública y sin
> cobro; para el corpus completo o uso comercial, solicitar autorización a la BCN.
