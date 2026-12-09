# Descarga y carga — normativa de clima

> **Fuente:** BCN Ley Chile.
> **Listado curado:** `rag/legal/clima.json`.
> **Estado:** 7 normas descargadas e ingresadas al RAG el 2026-12-09.
> **Resultado:** 7/7 `ready`, 853 chunks nuevos.
> **Cobertura:** reglamentos de la Ley 21.455, NDC 2025 y planes sectoriales
> de minería, energía, silvoagropecuario y recursos hídricos.

## Normas cargadas

- [x] **Decreto 16 de 2023, reglamento de instrumentos de gestión del cambio climático** — ID `1199418` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1199418) — `decreto-16-2023-instrumentos.pdf`
- [x] **Decreto 17 de 2024, reglamento de los sistemas de información sobre cambio climático** — ID `1208999` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1208999) — `decreto-17-2024-informacion.pdf`
- [x] **Decreto 28 de 2025, NDC 2025** — ID `1216833` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1216833) — `decreto-28-2025-ndc.pdf`
- [x] **Decreto 24 de 2025, plan sectorial de minería** — ID `1219649` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1219649) — `decreto-24-2025-mineria.pdf`
- [x] **Decreto 91 de 2025, plan sectorial de energía** — ID `1219807` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1219807) — `decreto-91-2025-energia.pdf`
- [x] **Decreto 16 de 2025, plan sectorial silvoagropecuario** — ID `1219395` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1219395) — `decreto-16-2025-silvoagro.pdf`
- [x] **Decreto 183 de 2026, plan sectorial de recursos hídricos** — ID `1228419` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1228419) — `decreto-183-2026-agua.pdf`

| Norma | Páginas | Chunks | Versión usada |
|---|---:|---:|---|
| Decreto 16/2023 | 35 | 90 | Vigente al 21-12-2023 |
| Decreto 17/2024 | 38 | 95 | Vigente al 03-12-2024 |
| Decreto 28/2025 (NDC) | 71 | 161 | Vigente al 20-09-2025 |
| Decreto 24/2025 (minería) | 110 | 128 | Vigente al 19-12-2025 |
| Decreto 91/2025 (energía) | 119 | 128 | Vigente al 26-12-2025 |
| Decreto 16/2025 (silvoagro) | 89 | 111 | Vigente al 11-12-2025 |
| Decreto 183/2026 (agua) | 107 | 140 | Vigente al 23-09-2026 |

## Capas y lectura

| Grupo | Capas | Norma principal |
|---|---|---|
| Estaciones en vivo | 10 variables: temperatura, humedad, radiación, precipitación, viento, UVB y presión | Decreto 17/2024 |
| Estaciones históricas | 7 series diarias y mensuales | Decreto 17/2024 |
| ARClim | 21 indicadores de calor, temperatura, heladas, precipitación, sequía, viento, radiación y humedad | Decreto 17/2024 y NDC 2025 |
| Copernicus | Humedad del suelo, MSI y MDMI | Decreto 17/2024 |
| `zonas_climaticas` | 14 zonas de Köppen-Geiger | Decreto 17/2024 y NDC 2025 |

## Transversales ya cargadas

- **Ley 21.455**: marco legal de los instrumentos, la NDC y los planes sectoriales.
- **Ley 19.300** y **D.S. 40/2012**: evaluación ambiental y SEIA.
- **Ley 21.600**: biodiversidad y áreas protegidas.
- **Ley 20.417**: MMA, SEA y SMA.
- **Ley 21.202**: humedales urbanos.
- **Ley 21.364**: gestión del riesgo de desastres.
- **Código de Aguas** y **Ley 21.435**: base del plan de recursos hídricos.
- **Ley 20.412** y **D.S. 51/2011**: base del plan silvoagropecuario.
- **Código de Minería**, **Ley 20.551** y **D.S. 248/2007**: base del plan de minería.
- **LGSE (DFL 4/2006)** y **Ley 21.305**: base del plan de energía.

## Brechas y decisiones

- **Estrategia Climática de Largo Plazo (ECLP):** es una política, no una norma BCN; además está en actualización 2026.
- **Plan Nacional de Adaptación:** política en actualización; no hay norma BCN vigente para cargar.
- **PARCC Atacama:** el plan de acción regional de Atacama no aparece publicado en BCN; habría que obtenerlo del Gobierno Regional.
- **Planes sectoriales pendientes:** biodiversidad, transporte, zona costera y pesca siguen en elaboración o consulta pública; no hay texto final.
- **Opcionales no cargados:** plan sectorial de turismo (Decreto 59/2025), planes de salud (Decretos 48/2026 y 49/2026) y reglamento del Comité Científico Asesor (Decreto 15/2023).
- La Ley 21.455 ya estaba cargada desde agua y no se duplica.

## Cómo se cargó

1. Se validó `rag/legal/clima.json` con `scripts/ingest-bcn.mjs --dry-run --list`.
2. Se descargaron las 7 normas desde BCN.
3. Se copiaron a `rag/inbox/legal/clima/`.
4. Se agregaron al manifiesto y se encolaron 7 jobs `ingest`.
5. Resultado: 7/7 `ready`, 853 chunks nuevos; corpus total 151 documentos y
   9.653 chunks.

> Los textos legales están fuera del derecho de autor; la edición, metadatos y
> compilación de BCN están bajo CC BY-NC-ND 4.0. La plataforma es pública y sin
> cobro; para el corpus completo o uso comercial, solicitar autorización a la BCN.
