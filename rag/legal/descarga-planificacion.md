# Descarga y carga — normativa de planificación y urbanismo

> **Fuentes:** BCN Ley Chile y Ministerio de Vivienda y Urbanismo (MINVU).
> **Listado curado:** `rag/legal/planificacion.json`.
> **Estado:** 15 normas nacionales y 9 instrumentos locales cargados el 2026-12-08.
> **Resultado:** 25 documentos, 25/25 `ready`, 1.963 chunks nuevos.
> **Cobertura:** APRICOST, borde costero, 10 PRC comunales y límites urbanos.

## Marco nacional

- [x] **DFL 458 de 1975, Ley General de Urbanismo y Construcciones** — ID `13560` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=13560) — `dfl-458-lguc.pdf`
- [x] **D.S. 47 de 1992, Ordenanza General de Urbanismo y Construcciones (OGUC)** — ID `8201` — [MINVU, texto consolidado octubre 2026](https://www.minvu.gob.cl/wp-content/uploads/2019/05/OGUC-Octubre-2026-D.S.-N%C2%B068-D.O.-02-10-2026_JCB_RLP-22-10-26.pdf) — `oguc-parte-1.pdf` y `oguc-parte-2.pdf`
- [x] **Ley 21.078, transparencia del mercado del suelo** — ID `1115067` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1115067) — `ley-21078-suelo.pdf`
- [x] **Ley 20.791, afectaciones de utilidad pública** — ID `1068832` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1068832) — `ley-20791-utilidad-publica.pdf`
- [x] **Ley 21.450, integración social en la planificación urbana** — ID `1176603` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1176603) — `ley-21450-integracion-social.pdf`
- [x] **Ley 20.958, aportes al espacio público** — ID `1095541` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1095541) — `ley-20958-espacio-publico.pdf`
- [x] **Decreto 475 de 1994, Política Nacional de Uso del Borde Costero** — ID `13662` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=13662) — `decreto-475-borde-costero.pdf`
- [x] **Decreto 469 de 2021, Política Nacional de Ordenamiento Territorial** — ID `1162254` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1162254) — `decreto-469-2021-pnot.pdf`
- [x] **Decreto 243 de 2026, reglamento de los PROT** — ID `1221939` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1221939) — `decreto-243-2026-prot.pdf`
- [x] **Decreto 152 de 2025, modifica la Política Nacional de Uso del Borde Costero** — ID `1216773` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1216773) — `decreto-152-2025-borde-costero.pdf`
- [x] **Ley 21.202, protección de humedales urbanos** — ID `1141461` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1141461) — `ley-21202-humedales.pdf`
- [x] **Ley 21.763, espacios públicos seguros y accesibles** — ID `1216300` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1216300) — `ley-21763-espacios-publicos.pdf`
- [x] **Ley 21.798, modifica la Ley 21.450** — ID `1219906` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1219906) — `ley-21798-integracion.pdf`
- [x] **Ley 21.284, modifica la Ley 20.958** — ID `1151532` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1151532) — `ley-21284-espacio-publico.pdf`
- [x] **Resolución 30 de 2019, actualización del APRICOST** — ID `1135392` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1135392) — `apricost-atacama.pdf`

### OGUC: texto consolidado y división

La OGUC no tiene una ficha única consolidada en BCN. Se usó el PDF oficial de MINVU actualizado por D.S. 68 de 2026 (D.O. 02-10-2026), de 581 páginas. Como el worker limita a 300 páginas por documento (`RAG_MAX_PAGES`), se dividió en:

- `oguc-parte-1.pdf`: páginas 1-300, 548 chunks.
- `oguc-parte-2.pdf`: páginas 301-581, 472 chunks.

A los chunks de la Parte 2 se les sumó 300 a `page_start` y `page_end` para conservar la numeración original de la OGUC. Si se reingiere la Parte 2, hay que repetir ese ajuste.

## Instrumentos locales

| Comuna | Documento | Fuente | Páginas | Chunks |
|---|---|---|---:|---:|
| Caldera | Ordenanza Local del PRC, texto refundido 2021 | [BCN `1165446`](https://www.bcn.cl/leychile/navegar?idNorma=1165446) | 57 | 44 |
| Chañaral | PRC y Plan Seccional, Decreto 373 de 2004 | [BCN `237011`](https://www.bcn.cl/leychile/navegar?idNorma=237011) | 32 | 65 |
| Copiapó | Ordenanza Local del PRC, Decreto 3.381 de 2002 | [Diario Oficial](https://drive.google.com/file/d/16Bk2_E-Fwr7dy3rO_r4yNkP9AkBHHXkI/view) | 13 | 69 |
| Copiapó | Modificación sector Río Copiapó, consolidada a 2024 | [BCN `1043657`](https://www.bcn.cl/leychile/navegar?idNorma=1043657) | 13 | 18 |
| Diego de Almagro | PRC, Resolución 1 de 2011 | [BCN `1031605`](https://www.bcn.cl/leychile/navegar?idNorma=1031605) | 32 | 29 |
| Freirina | PRC, Decreto 2.932 de 2008 | [BCN `1008963`](https://www.bcn.cl/leychile/navegar?idNorma=1008963) | 24 | 42 |
| Huasco | Actualización del PRC, Decreto 172 de 2021 | [Diario Oficial](https://www.imhuasco.cl/transparencia2014/municipalidad/secpla/DIARIO%20OFICIAL%20PLAN%20REGULADOR%201893191.pdf) | 42 | 34 |
| Vallenar | Enmienda 00, Decreto 3.595 de 2003 | [BCN `217101`](https://www.bcn.cl/leychile/navegar?idNorma=217101) | 2 | 3 |
| Vallenar | Enmienda 01, Decreto 812 de 2013 | [BCN `1049234`](https://www.bcn.cl/leychile/navegar?idNorma=1049234) | 2 | 3 |

## Capas y lectura

| Capa | Qué aporta | Norma o instrumento principal |
|---|---|---|
| `plan_regulador_intercomunal_costero_norte` | Zonas del APRICOST, usos permitidos/prohibidos, decreto y ordenanza | Resolución 30/2019, LGUC, OGUC y Ley 21.078 |
| `plan_regulador_intercomunal_costero_sur` | Zonas del APRICOST, usos permitidos/prohibidos, decreto y ordenanza | Resolución 30/2019, LGUC, OGUC y Ley 21.078 |
| `borde_costero` | Macrozonificación del borde costero, glosa y memoria | Decreto 475/1994, Decreto 152/2025 y LGUC |
| `prc_caldera` | Zonas, usos y decreto del PRC | Ordenanza Local de Caldera (2021) |
| `prc_chañaral` | Zonas, usos y decreto del PRC | Decreto 373/2004 |
| `prc_chañaral_el_salado` | Plan seccional de El Salado | Decreto 373/2004 |
| `prc_chañaral_flamenco` | Plan seccional de Flamenco | Decreto 373/2004 |
| `prc_chañaral_portofino` | Plan seccional de Portofino | Decreto 373/2004 |
| `prc_copiapo` | Zonas, usos y modificaciones del PRC | Ordenanza 2002 y modificación Río Copiapó |
| `prc_diego_almagro` | Zonas y usos del PRC | Resolución 1/2011 |
| `prc_freirina` | Zonas y usos del PRC | Decreto 2.932/2008 |
| `prc_huasco` | Zonas y usos del PRC | Decreto 172/2021 |
| `prc_vallenar` | Zonas y usos del PRC | Enmiendas 2003 y 2013 |
| `limites_urbanos` | Instrumento, decreto, fecha y municipio | LGUC, OGUC y decretos de cada PRC |

## Brechas y decisiones

- **Vallenar:** el PRC base de 1981 (Decreto 324) y la actualización 2019 están escaneados sin capa de texto. El pipeline no hace OCR, así que solo se cargaron las enmiendas 2003 y 2013 de BCN. Queda pendiente aplicar OCR al PRC base y a la ordenanza 2019.
- **Caldera:** el `Link_Decreto` de la capa apunta al Decreto 225 de 2010, anterior al texto refundido de 2021. Se usó la ordenanza BCN `1165446` vigente y se omitió el decreto de 2010.
- **Huasco:** el estudio completo de 81 páginas duplica la ordenanza publicada en el Diario Oficial; se cargó solo el Decreto 172/2021.
- **Freirina y Diego de Almagro:** las copias del Diario Oficial coinciden con los decretos de BCN; se cargaron una sola vez.
- **APRICOST:** la ordenanza escaneada de 39 páginas duplica el texto de la Resolución 30/2019, que sí tiene capa de texto.
- **Límites urbanos:** no hay un PDF legal único; se explican con la LGUC, la OGUC y los decretos de cada PRC.
- **PRC sin texto cargado:** no hay PRC de Tierra Amarilla; la capa de límites urbanos se apoya en la LGUC.

## Cómo se cargó

1. Se validó `rag/legal/planificacion.json` con `scripts/ingest-bcn.mjs --dry-run --list`.
2. Se descargaron las normas de BCN, la OGUC de MINVU y los instrumentos locales.
3. Se comprimieron los PDF que superaban 25 MB y se dividió la OGUC en dos partes.
4. Se copiaron a `rag/inbox/legal/planificacion/`.
5. Se agregaron al manifiesto y se encolaron 25 jobs `ingest`.
6. Resultado: 25/25 `ready`, 1.963 chunks nuevos; corpus total 137 documentos y 8.376 chunks.

> Los textos legales están fuera del derecho de autor; la edición, metadatos y
> compilación de BCN están bajo CC BY-NC-ND 4.0. Los documentos de MINVU y de
> las municipalidades son documentos públicos oficiales. La plataforma es pública
> y sin cobro; para el corpus completo o uso comercial, solicitar autorización a
> la BCN.
