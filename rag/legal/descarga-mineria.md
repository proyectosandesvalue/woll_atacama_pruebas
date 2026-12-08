# Descarga y carga — normativa de minería

> **Fuente:** BCN Ley Chile.
> **Listado curado:** `rag/legal/mineria.json`.
> **Estado:** 11 normas descargadas e ingresadas al RAG el 2026-12-07.
> **Cobertura:** capas `yacimientos`, `relaves_mineros_sernageomin`,
> `sonami_mapa_minero`, `distritos_mineros`, `puertos`, `red_ferroviaria`,
> `plantas_desaladoras_puntos`, `desaladoras_acueductos` y `copernicus_swir`.

## Listado cargado

### Código de Minería y concesiones

- [x] **Ley 18.248, Código de Minería** — ID `29668` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=29668) — `ley-18248-codigo-mineria.pdf`
- [x] **Ley 18.097, Ley Orgánica Constitucional sobre Concesiones Mineras** — ID `29522` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=29522) — `ley-18097-concesiones-mineras.pdf`
- [x] **Ley 21.649, modifica el Código de Minería y la Ley 21.420** — ID `1199624` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1199624) — `ley-21649-codigo-mineria.pdf`
- [x] **Ley 21.853, modifica el Código de Minería y las leyes 21.420 y 21.649** — ID `1229799` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1229799) — `ley-21853-codigo-mineria.pdf`

### Cierre de faenas y relaves

- [x] **Ley 20.551, regula el cierre de faenas e instalaciones mineras** — ID `1032158` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1032158) — `ley-20551-cierre-faenas.pdf`
- [x] **Ley 21.169, modifica la Ley 20.551** — ID `1134002` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1134002) — `ley-21169-cierre-faenas.pdf`
- [x] **D.S. N° 248 de 2007, reglamento de depósitos de relaves** — ID `259901` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=259901) — `ds-248-2007-relaves.pdf`

### Seguridad y trabajo

- [x] **D.S. N° 132 de 2004, Reglamento de Seguridad Minera** — ID `221064` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=221064) — `ds-132-2004-seguridad-minera.pdf`
- [x] **Ley 16.744, accidentes del trabajo y enfermedades profesionales** — ID `28650` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=28650) — `ley-16744-accidentes-trabajo.pdf`

### Tributación y permisos

- [x] **Ley 21.420, reduce o elimina exenciones tributarias** — ID `1172303` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1172303) — `ley-21420-exenciones-tributarias.pdf`
- [x] **Ley 21.770, ley marco de autorizaciones sectoriales** — ID `1216930` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1216930) — `ley-21770-autorizaciones-sectoriales.pdf`

## Normas transversales (ya cargadas en agua)

- **Ley 19.300** y **D.S. 40/2012**: evaluación ambiental de proyectos mineros.
- **Ley 21.455**: cambio climático.
- **Código de Aguas** y **Ley 21.435**: agua y desalinización.
- **D.S. 90/2000** y **D.S. 46/2002**: emisiones líquidas.

## Capas y lectura

| Capa | Qué aporta | Norma principal |
|---|---|---|
| `yacimientos` | 2.090 registros de recurso, tipo, tamaño, actividad y propietario | Código de Minería y Ley 18.097 |
| `distritos_mineros` | Distritos de SONAMI y superficie | Código de Minería |
| `sonami_mapa_minero` | 75 minas/plantas, mineral, estado y compañía | Código de Minería y Ley 18.097 |
| `relaves_mineros_sernageomin` | 172 depósitos, estado, método, volúmenes y resoluciones | Ley 20.551 y D.S. 248/2007 |
| `puertos` | Puertos mineros y decretos de Directemar | Infraestructura/planificación, no norma minera |
| `red_ferroviaria` | Líneas y actividad | Transporte/planificación, no norma minera |
| `plantas_desaladoras_puntos` | Plantas, estado y producción | Código de Aguas, Ley 21.435 y SEIA |
| `desaladoras_acueductos` | Acueductos y obras asociadas | Código de Aguas, Ley 21.435 y SEIA |
| `copernicus_swir` | Índice satelital de minerales | Sin norma; metodología de teledetección |

## Brechas

- No hay PDFs de minería en `Descargas/Atacama`; las normas se descargaron de BCN.
- `puertos` y `red_ferroviaria` no tienen una norma minera específica. Se cruzan con planificación, transporte y concesiones marítimas.
- `yacimientos` es un inventario geológico; no todos los registros tienen una norma propia.
- `copernicus_swir` no tiene norma; es una metodología de teledetección.
- **D.S. 594/1999** (condiciones sanitarias en lugares de trabajo) queda como candidata pendiente de ID verificado.
- **Ley 21.420** se incluyó como norma tributaria/royalty por validación del usuario; no es una norma de operación minera.

## Cómo se cargó

1. Se validó `rag/legal/mineria.json` con `scripts/ingest-bcn.mjs --dry-run --list`.
2. Se descargaron los 11 PDFs desde BCN.
3. Se copiaron a `rag/inbox/legal/mineria/`.
4. Se agregaron al manifiesto y se encolaron 11 jobs `ingest`.
5. Resultado: 11/11 `ready`, 1.072 chunks.

> Los textos legales están fuera del derecho de autor; la edición, metadatos y
> compilación de BCN están bajo CC BY-NC-ND 4.0. La plataforma es pública y sin
> cobro; para el corpus completo o uso comercial, solicitar autorización a la BCN.
