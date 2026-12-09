# Documentos pendientes del corpus legal

> **Fecha:** 2026-12-09.
> **Estado del corpus:** 151 documentos, 151 `ready`, 9.653 chunks.
> **Alcance:** listados curados de `rag/legal/` y manifiesto `rag/manifest.json`.

## Pendientes accionables

| Documento | Dimensión | Motivo | Acción |
|---|---|---|---|
| D.S. 145/2009, calidad primaria para sedimentos | Agua | `idNorma` no resuelto; no está cargado | Resolver ID en BCN o fuente DGA y descargar |
| D.S. 146/2009, calidad primaria para la biota | Agua | `idNorma` no resuelto; no está cargado | Resolver ID en BCN o fuente DGA y descargar |
| D.S. 61/2023, reglamento de la Ley 21.349 sobre fertilizantes | Agricultura | ID `1195412` confirmado, pero no se descargó | Descargar e ingresar |
| PRC base de Vallenar (Decreto 324/1981) y actualización 2019 | Planificación | PDF escaneados sin capa de texto; el pipeline no hace OCR | Aplicar OCR o conseguir versión con texto |
| Reglamento del SNAP | Otros | Sigue en consulta pública; no hay texto final | Esperar publicación final |
| PARCC Atacama | Clima | No está publicado en BCN | Buscar en el Gobierno Regional de Atacama |
| Planes sectoriales de biodiversidad, transporte, zona costera y pesca | Clima | En elaboración o consulta pública; sin texto final | Esperar publicación final |
| ECLP y Plan Nacional de Adaptación | Clima | Son políticas en actualización, no normas BCN | Decidir si se cargan como documentos de política |

## Opcionales no cargados

| Documento | Dimensión | Motivo |
|---|---|---|
| Decreto 15/2023, reglamento del Comité Científico Asesor | Clima | Organización interna; no aporta a las capas |
| Decreto 59/2025, plan sectorial de turismo | Clima | La dimensión no tiene capas de turismo |
| Decreto 48/2026, plan sectorial de salud, mitigación | Clima | La dimensión no tiene capas de salud |
| Decreto 49/2026, plan sectorial de salud, adaptación | Clima | La dimensión no tiene capas de salud |
| D.S. 10/2026, registro público de sanciones del SBAP | Otros | Reglamento específico; la Ley 21.600 cubre el marco |
| DFL 235/1999, recuperación de suelos degradados | Suelo | Sistema anterior a la Ley 20.412; histórico |

## Descartados, duplicados o incluidos en otro texto

| Documento | Motivo |
|---|---|
| Ley 18.362 (SNASPE) | Derogada por la Ley 21.600 el 06-09-2023 |
| Decreto 225/2010 de Caldera | Reemplazado por la ordenanza BCN 2021 |
| Estudio completo del PRC de Huasco | Duplica la ordenanza del Diario Oficial |
| Copia del Diario Oficial de Freirina | Duplica el Decreto 2.932/2008 de BCN |
| Copia del Diario Oficial de Diego de Almagro | Duplica la Resolución 1/2011 de BCN |
| Ordenanza APRICOST escaneada | Duplica la Resolución 30/2019 de BCN |
| Límites urbanos | No tienen un PDF legal único |
| Ley 19.833 | Ya incorporada en el texto vigente del DL 1.939 |
| Decreto 1/2025 | Ya incorporado en el Decreto 82/2010 |
| Decreto 35/2016 | Ya incorporado en el Decreto 83/2010 |
| Ley 20.089 y D.S. 3/2016 | Cargados; el flag `verified=false` del listado quedó obsoleto |

## Catálogo DGA

- 124 documentos únicos.
- 22 del núcleo cargados.
- 5 escaneados del núcleo resueltos con la versión BCN.
- 102 referencias de catálogo no programadas: 42 criterios, 52 procedimientos, 6 históricos, 1 referencia y 1 cross-ref.
- Las 102 referencias no son pendientes del alcance aprobado; están disponibles en `rag/legal/dga-catalogo.json` si se quiere ampliar.

## Estado operativo del RAG

- 151 documentos `ready`; no hay documentos `needs_ocr` en la base.
- 1 job `failed` histórico: `res-892-2020-lmr-plaguicidas` por `FILE_TOO_LARGE`; se resolvió con un PDF comprimido y el documento está `ready`.
- 2 jobs `skipped` por duplicado: `codigo-aguas` y `calidad-agua`; ambos están cargados.
- Los PRC escaneados de Vallenar nunca se encolaron, por eso no aparecen como `needs_ocr`.

> Los textos legales están fuera del derecho de autor; la edición/metadatos de
> BCN están bajo CC BY-NC-ND 4.0. La plataforma es pública y sin cobro.
