# Descarga manual — normativa de agua (BCN)

> **Uso:** descargar la **versión vigente** de cada norma desde la red chilena,
> guardarla como PDF con el nombre sugerido y cargarla al RAG. Los textos
> legales están fuera del derecho de autor; la edición, metadatos y compilación
> de BCN están bajo **CC BY-NC-ND 4.0**. Para el corpus completo o uso
> comercial, solicita autorización a la BCN.
>
> **Fuente:** BCN Ley Chile. Guardar siempre la URL de la norma y la fecha de
> la versión descargada. Citar “Ley Chile - Biblioteca del Congreso Nacional”.
>
> **Listado curado:** `rag/legal/norms.json`. Este archivo es la lista de
> descarga; los IDs marcados “por resolver” se buscan en BCN y se agregan al
> JSON antes de cargar.
>
> **Fuente alternativa DGA:** la página
> [Legislación de la DGA](https://dga.mop.gob.cl/legislacion/) publica los PDF
> oficiales de casi todas estas normas y de otras que no están en BCN. El
> catálogo completo está en `rag/legal/dga-catalogo.json` y el checklist en
> `rag/legal/descarga-dga.md`. Ojo: cinco reglamentos del núcleo están
> escaneados y el pipeline RAG no hace OCR.

## Cómo descargar

1. Abrir el enlace en el navegador desde Chile.
2. Verificar que diga **Última Versión** (o la versión vigente a la fecha).
3. Anotar la fecha de versión que muestra la ficha.
4. Usar **Descargar PDF** de la ficha de BCN. Si no aparece, usar Imprimir →
   Guardar como PDF.
5. Guardar con el nombre sugerido, por ejemplo `codigo-de-aguas.pdf`.
6. Si la norma supera las **300 páginas** o los **25 MB**, avisar antes de
   cargarla: el pipeline RAG tiene ese límite. Se puede subir el límite o usar
   el XML/HTML y convertirlo a texto.
7. Si el PDF es una imagen escaneada, el pipeline la marcará `needs_ocr`.

## Listado

### Código de Aguas y derechos

- [ ] **Código de Aguas (DFL N° 1.122 de 1981, texto vigente)** — ID `5605` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=5605) — `codigo-de-aguas.pdf`
- [ ] **Ley 21.435 reforma el Código de Aguas** — ID `1174443` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1174443) — `reforma-codigo-de-aguas-2022.pdf`
- [ ] **Ley 21.841, prórroga de regularización e inscripción** — ID `1228972` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1228972) — `ley-21841-2026-prorroga-regularizacion.pdf`
- [ ] **Ley 21.740, fiscalización y vigilancia de la DGA** — ID `1212671` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1212671) — `ley-21740-2025-fiscalizacion.pdf`
- [ ] **Ley 21.671, decretos de escasez hídrica** — ID `1203876` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1203876) — `ley-21671-2024-escasez-hidrica.pdf`
- [ ] **Ley 21.586, inscripción y perfeccionamiento de derechos** — ID `1194150` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1194150) — `ley-21586-2023-perfeccionamiento.pdf`
- [ ] **D.S. 53/2025, derechos no extractivos o in situ** — ID `1214648` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1214648) — `ds-53-2025-derechos-in-situ.pdf`
- [ ] **D.S. 58/2023, planes estratégicos de recursos hídricos** — ID `1199798` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1199798) — `ds-58-2023-planes-estrategicos.pdf`
- [ ] **D.S. 53/2020, monitoreo de extracciones efectivas** — ID `1150576` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1150576) — `ds-53-2020-monitoreo-extracciones.pdf` — ⚠️ escaneado en DGA; usar BCN
- [ ] **D.S. 50/2015, obras hidráulicas mayores** — ID `1085618` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1085618) — `ds-50-2015-obras-mayores.pdf` — ⚠️ escaneado en DGA; usar BCN
- [ ] **D.S. 203/2013, aguas subterráneas** — ID `1060095` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1060095) — `ds-203-2013-aguas-subterraneas.pdf` — ⚠️ escaneado en DGA; usar BCN
- [ ] **D.S. 14/2012, caudal ecológico mínimo** — ID `1053200` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1053200) — `ds-14-2012-caudal-ecologico.pdf` — ⚠️ escaneado en DGA; usar BCN
- [ ] **D.S. 177/2012, usos no contemplados en la tabla de equivalencia** — ID `1041160` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1041160) — `ds-177-2012-tabla-equivalencias.pdf` — ⚠️ escaneado en DGA; usar BCN
- [ ] **D.S. 1.220/1997, catastro público de aguas** — ID `121902` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=121902) — `ds-1220-1997-catastro-publico.pdf`
- [ ] **D.S. 187/1983, registro de organizaciones de usuarios** — ID `10657` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=10657) — `ds-187-1983-organizaciones-usuarios.pdf`
- [ ] **D.S. 743/2005, tabla de equivalencia caudales/usos** — ID `245204` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=245204) — `ds-743-2005-tabla-equivalencias.pdf`
- [ ] **D.S. 189/2010, artículo 129 bis 21 del Código de Aguas** — ID `1020551` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1020551) — `ds-189-2010-art-129-bis-21.pdf`
- [ ] **D.S. 138/2009, operación de embalses ante crecidas** — ID `1010784` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1010784) — `ds-138-2009-embalses.pdf`
- [ ] **D.S. 51/2023, fondo de investigación en recursos hídricos** — ID `1199915` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1199915) — `ds-51-2023-fondo-investigacion.pdf`
- [ ] **D.S. 52/2023, coordinación de programas de investigación** — ID `1197604` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1197604) — `ds-52-2023-coordinacion-investigacion.pdf`

> Este núcleo se agregó al listado el 2026-12-06 después de contrastar la página
> de la DGA con BCN. Los cinco PDF marcados como escaneados no se pueden ingerir
> sin OCR; descarga la versión de BCN o aplica OCR antes de cargarlos.

### Calidad de aguas y emisiones

- [ ] **D.S. N° 90 de 2000, RILes a aguas marinas y continentales superficiales** — ID `182637` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=182637) — `ds-90-2000-riles.pdf`
- [ ] **D.S. N° 46 de 2002, RILes a aguas subterráneas** — ID `206883` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=206883) — `ds-46-2002-riles-subterraneas.pdf`
- [ ] **D.S. N° 143 de 2009, calidad primaria aguas continentales para recreación** — ID `288386` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=288386) — `ds-143-2009-calidad-aguas-continentales.pdf`
- [ ] **D.S. N° 144 de 2009, calidad primaria aguas marinas para recreación** — ID `1001042` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1001042) — `ds-144-2009-calidad-aguas-marinas.pdf`
- [ ] **D.S. N° 145 de 2009, calidad primaria para sedimentos** — ID por resolver — [Buscar en BCN](https://www.google.com/search?q=site%3Abcn.cl%2Fleychile+D.S.+N%C2%B0+145+de+2009+calidad+primaria+sedimentos) — `ds-145-2009-sedimentos.pdf`
- [ ] **D.S. N° 146 de 2009, calidad primaria para la biota** — ID por resolver — [Buscar en BCN](https://www.google.com/search?q=site%3Abcn.cl%2Fleychile+D.S.+N%C2%B0+146+de+2009+calidad+primaria+biota) — `ds-146-2009-biota.pdf`

### Glaciares

- [ ] **D.S. N° 50 de 2023, monitoreo e inventario de glaciares y nieves** — ID por resolver — [Buscar en BCN](https://www.google.com/search?q=site%3Abcn.cl%2Fleychile+Decreto+50+2023+glaciares+nieves+monitoreo+inventario) — `ds-50-2023-glaciares-dga.pdf`

> No existe una ley específica de glaciares vigente. La protección se cubre
> con el Código de Aguas, la Ley 21.435, la Ley 19.300 y el Reglamento del SEIA.

### Planificación y conservación

- [ ] **Resolución Exenta N° 4.000 de 2023, manual de normas y procedimientos para la conservación y protección de recursos hídricos** — ID `1200418` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1200418) — `res-dga-4000-2023.pdf`

### Ambiental / SEIA

- [ ] **Ley 19.300 sobre Bases Generales del Medio Ambiente** — ID `30667` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=30667) — `ley-19300-bases-medio-ambiente.pdf`
- [ ] **D.S. N° 40 de 2012, Reglamento del SEIA** — ID `1053563` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1053563) — `ds-40-2012-reglamento-seia.pdf`

### Cambio climático

- [ ] **Ley 21.455, Ley Marco de Cambio Climático** — ID `1177286` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1177286) — `ley-21455-cambio-climatico.pdf`

### Sanitario: consumo humano y aguas servidas

- [ ] **Código Sanitario (DFL N° 725 de 1968, texto vigente)** — ID `5595` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=5595) — `codigo-sanitario.pdf`
- [ ] **DFL N° 382 de 1988, Ley General de Servicios Sanitarios** — ID `5545` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=5545) — `dfl-382-1988-servicios-sanitarios.pdf`
- [ ] **D.S. N° 735 de 1969, agua destinada al consumo humano** — ID `197226` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=197226) — `ds-735-1969-agua-consumo-humano.pdf`
- [ ] **Ley 21.075, recolección, reutilización y disposición de aguas grises** — ID `1115066` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1115066) — `ley-21075-aguas-grises.pdf`
- [ ] **D.S. N° 40 de 2022, condiciones sanitarias para reutilización de aguas grises** — ID `1203416` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1203416) — `ds-40-2022-aguas-grises.pdf`
- [ ] **D.S. N° 50 de 2002, RIDAA** — ID `207101` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=207101) — `ds-50-2002-ridaa.pdf`
- [ ] **D.S. N° 4 de 2009, manejo de lodos de plantas de tratamiento de aguas servidas** — ID `1007456` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1007456) — `ds-4-2009-lodos-ptas.pdf`
- [ ] **Ley 20.998, servicios sanitarios rurales** — ID `1100197` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1100197) — `ley-20998-servicios-sanitarios-rurales.pdf`
- [ ] **D.S. N° 50 de 2020, reglamento de la Ley 20.998 sobre servicios sanitarios rurales** — ID `1150724` — [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1150724) — `ds-50-2020-reglamento-servicios-sanitarios-rurales.pdf`

## Cómo cargarlas al programa

### Opción A — Panel admin (recomendada para PDFs)

1. Entrar a `/admin.html` → **RAG**.
2. Subir cada PDF con el `slug` y el nombre de archivo sugerido.
3. Completar:
   - `title`: el título de la lista.
   - `source_url`: la URL de BCN de la norma.
   - `publisher`: `BCN`.
   - `license`: `BCN Ley Chile; CC BY-NC-ND 4.0; texto legal fuera de derecho de autor; atribución a Ley Chile – BCN.`.
   - `published_at`: fecha original de publicación.
   - `tags`: `normativa`, `bcn`, `agua`, la categoría y el tema.
   - `copyright_cleared`: solo si el uso está autorizado.
4. El panel encola el job y el `rag-worker` genera chunks/embeddings.

### Opción B — Archivos + manifiesto

1. Copiar los PDFs a `rag/inbox/legal/` en el VPS.
2. Agregar cada entrada a `rag/manifest.json`:

```json
{
  "file": "inbox/legal/codigo-de-aguas.pdf",
  "slug": "codigo-de-aguas",
  "title": "Código de Aguas (DFL N° 1.122, texto vigente)",
  "source_url": "https://www.bcn.cl/leychile/navegar?idNorma=5605",
  "publisher": "BCN",
  "license": "BCN Ley Chile; CC BY-NC-ND 4.0; texto legal fuera de derecho de autor; atribución a Ley Chile – BCN.",
  "language": "es",
  "published_at": "1981-10-29",
  "copyright_cleared": true,
  "tags": ["normativa", "bcn", "agua", "codigo_aguas"]
}
```

3. Ingerir solo ese documento:

```bash
deploy/vps/compose.sh run --rm -T --entrypoint node rag-worker \
  scripts/ingest_docs.mjs --only codigo-de-aguas
```

## Notas

- Descargar **solo la versión vigente**; no hacen falta las versiones históricas.
- Anotar la fecha de versión de la ficha de BCN. El `published_at` del
  manifiesto es la fecha original; la fecha de versión se puede agregar a las
  notas o a los tags.
- Si un ID queda “por resolver”, buscar la norma en BCN y agregar el `idNorma`
  a `rag/legal/norms.json` antes de cargarla.
- Si el PDF supera 300 páginas o 25 MB, avisar antes de subirlo.
- La autorización de uso de BCN sigue pendiente: no publicar el corpus en el
  chat hasta confirmarla.
