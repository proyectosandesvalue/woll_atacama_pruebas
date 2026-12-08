# Descarga y carga — normativa de riesgos

> **Fuente:** BCN Ley Chile.
> **Listado curado:** `rag/legal/riesgos.json`.
> **Estado:** 10 normas descargadas e ingresadas al RAG el 2026-12-08.
> **Cobertura:** capas `volcanes_activos`, `grandes_terremotos`,
> `incendios_forestales`, `puntos_criticos_invierno_2024` y `remociones_masa`.

## Normas cargadas

### Gestión del riesgo y emergencias

- [x] **Ley 21.364, Sistema Nacional de Prevención y Respuesta ante Desastres** — ID `1163423` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1163423) — `ley-21364-sinapred.pdf`
- [x] **D.S. N° 86 de 2023, organismos técnicos de monitoreo de amenazas** — ID `1196971` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1196971) — `ds-86-2023-monitoreo-amenazas.pdf`
- [x] **D.S. N° 338 de 2023, Programa para la Gestión del Riesgo de Desastres** — ID `1196044` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1196044) — `ds-338-2023-gestion-riesgo.pdf`
- [x] **D.S. N° 2.724 de 2024, Plan Nacional de Emergencia** — ID `1209123` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1209123) — `ds-2724-2024-plan-emergencia.pdf`

### Incendios forestales

- [x] **Ley 21.744, crea el Servicio Nacional Forestal** — ID `1213574` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1213574) — `ley-21744-senaf.pdf`
- [x] **D.S. N° 733 de 1982, prevención y combate de incendios forestales** — ID `199611` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=199611) — `ds-733-1982-incendios.pdf`

### Sismos, crecidas y alertas

- [x] **Ley 16.282, sismos o catástrofes** — ID `214428` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=214428) — `ley-16282-sismos-catastrofes.pdf`
- [x] **Ley 20.304, operación de embalses frente a crecidas** — ID `283312` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=283312) — `ley-20304-operacion-embalses.pdf`
- [x] **D.S. N° 12 de 2026, plan sectorial de riesgo del Ministerio de Agricultura** — ID `1222406` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1222406) — `ds-12-2026-plan-agricultura.pdf`
- [x] **D.S. N° 147 de 2026, interoperación y difusión de mensajería de alerta** — ID `1220067` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1220067) — `ds-147-2026-alertas.pdf`

## Transversales reutilizadas

- **Ley 19.300** y **D.S. 40/2012**: evaluación ambiental y análisis de riesgo.
- **Ley 21.455**: cambio climático.
- **Código de Aguas** y **Ley 21.435**: cauces, quebradas y obras hidráulicas.
- **D.S. 138/2009**: reglamento de la Ley 20.304; ya cargado en agua.
- **D.S. 594/1999**: condiciones sanitarias en lugares de trabajo; ya cargado en energía.

## Capas y lectura

| Capa | Qué aporta | Norma principal |
|---|---|---|
| `volcanes_activos` | 4 volcanes de Atacama con ranking Sernageomin, peligro, exposición y riesgo | Ley 21.364, D.S. 86/2023 y Plan Nacional de Emergencia |
| `grandes_terremotos` | 15 sismos históricos destructivos | Ley 21.364, D.S. 86/2023 y Ley 16.282 |
| `incendios_forestales` | 100 incendios 2023-2024, causa, vegetación y superficie | Ley 21.744 y D.S. 733/1982 |
| `puntos_criticos_invierno_2024` | 420 puntos críticos, causa, acciones y responsabilidad | Ley 21.364, Plan Nacional de Emergencia y Ley 20.304 |
| `remociones_masa` | 363 eventos, tipo, material, detonante y fecha | Ley 21.364, D.S. 86/2023 y SEIA |

## Brechas

- No hay PDFs de riesgos en `Descargas/Atacama`; las normas se descargaron de BCN.
- `puntos_criticos_invierno_2024` no tiene una ley propia: aplican la Ley 21.364, el Plan Nacional de Emergencia y la Ley 20.304.
- `incendios_forestales` son datos históricos de CONAF; la institución actual es SENAF (Ley 21.744), pero el reglamento operativo sigue siendo el D.S. 733/1982.
- `volcanes` y `remociones` son monitoreo técnico de Sernageomin; el D.S. 86/2023 define su rol.
- `grandes_terremotos` es un catálogo histórico del CSN; la Ley 16.282 es la norma histórica de catástrofes y la Ley 21.364 es el marco actual.
- La Ley 16.282 se incluye como norma histórica/complementaria, no como marco principal.

## Cómo se cargó

1. Se validó `rag/legal/riesgos.json` con `scripts/ingest-bcn.mjs --dry-run --list`.
2. Se descargaron las 10 normas desde BCN.
3. Se copiaron a `rag/inbox/legal/riesgos/`.
4. Se agregaron al manifiesto y se encolaron 10 jobs `ingest`.
5. Resultado: 10/10 `ready`, 384 chunks.

> Los textos legales están fuera del derecho de autor; la edición, metadatos y
> compilación de BCN están bajo CC BY-NC-ND 4.0. La plataforma es pública y sin
> cobro; para el corpus completo o uso comercial, solicitar autorización a la BCN.
