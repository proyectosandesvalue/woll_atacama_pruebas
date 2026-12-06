# Descarga y carga — legislación de aguas de la DGA

> **Fuente:** [Dirección General de Aguas — Legislación](https://dga.mop.gob.cl/legislacion/)
> **Catálogo estructurado:** `rag/legal/dga-catalogo.json`
> **Listado curado del chat:** `rag/legal/norms.json`
> **Fecha de revisión:** 2026-12-06

## Qué es y qué no es esta página

La página de la DGA reúne **normativa sectorial de aguas**: leyes, decretos,
resoluciones, manuales y circulares que usa la Dirección General de Aguas. No es
“toda la normativa chilena”. Para las otras dimensiones del visor (agricultura,
minería, energía, riesgos, planificación) hay que usar sus propios servicios y
listados.

Sirve muy bien como fuente primaria para la dimensión **agua**, pero no se debe
cargar completa al RAG sin filtrar: mezcla normas estructurales con actos
administrativos transitorios, manuales internos y documentos duplicados.

## Resumen del inventario

| Sección | Enlaces listados | Documentos únicos | ZIP de la sección |
|---|---:|---:|---|
| Leyes | 15 | 15 | [Descargar ZIP](https://dga.mop.gob.cl/?document_manager_download=8d2a6fdf605c12c42dc83affdbf86548) |
| Normativa de Aguas | 75 | 72 | [Descargar ZIP](https://dga.mop.gob.cl/?document_manager_download=b731304099e75a88f7766ee323e64fb3) |
| Circulares | 37 | 37 | [Descargar ZIP](https://dga.mop.gob.cl/?document_manager_download=6c55a1e9a56dbc791a473df82207aa77) |
| **Total** | **127** | **124** | — |

La página tiene **3 URLs repetidas**. Al deduplicar quedan **124 documentos**:
11 leyes, 2 DFL (Código de Aguas y DFL 2.603), 1 Constitución, 21 decretos,
43 resoluciones, 37 circulares y 9 manuales o guías. La Resolución DGA Exenta
N° 3.183/2026 aparece en “Leyes” y en “Normativa de Aguas”; se cuenta una sola
vez y se conserva en “Leyes”.

### Duplicados detectados

| Documento | URL repetida |
|---|---|
| Resolución DGA Exenta N° 3.183 de 2026 | `Resolucion-3183_2026-1.pdf` |
| Resolución DGA N° 1.208 de 2020 | `res_1208_2020.pdf` |
| Resolución DGA N° 1.360 de 2021 | `res_1360_2021.pdf` |

También hay dos enlaces que no son normas de aguas y que el catálogo excluye del
núcleo: el **organigrama** de la DGA (menú) y la **Constitución Política**, que
solo se conserva como referencia.

## Prioridad de carga

No conviene ingerir los 124 documentos de una vez. El chat puede citar una
circular de 2020 sobre suspensión de plazos en vez del Código de Aguas si todo
compite en el mismo índice. La carga recomendada es por capas:

| Prioridad | Qué incluye | Documentos | Cuándo cargar |
|---|---|---:|---|
| **A — Núcleo** | Código de Aguas, leyes estructurales y reglamentos | 22 | Primero, con evaluación |
| **B — Criterios** | Manuales, guías y resoluciones técnicas | 42 | Después de validar A |
| **C — Procedimiento** | Circulares y actos administrativos | 52 | Solo si el chat necesita trámites |
| **D — Histórico / referencia** | Leyes modificatorias antiguas, Constitución, norma ya listada | 8 | No cargar salvo consulta específica |

### A — Núcleo normativo (22 documentos)

Estos son los que conviene descargar primero. La columna **Texto** indica si el
PDF de la DGA trae capa de texto o si es un escaneo.

| Norma | Año | Texto | DGA | BCN |
|---|---:|---|---|---|
| [Código de Aguas](https://dga.mop.gob.cl/uploads/sites/13/2024/06/DFL-1122_29-OCT-1981.pdf) | 1981 | ✅ texto | [PDF](https://dga.mop.gob.cl/uploads/sites/13/2024/06/DFL-1122_29-OCT-1981.pdf) | [5605](https://www.bcn.cl/leychile/navegar?idNorma=5605) |
| [Ley 21.841, prórroga de regularización e inscripción](https://dga.mop.gob.cl/uploads/sites/13/2024/06/Ley-21841.pdf) | 2026 | ✅ texto | [PDF](https://dga.mop.gob.cl/uploads/sites/13/2024/06/Ley-21841.pdf) | [1228972](https://www.bcn.cl/leychile/navegar?idNorma=1228972) |
| [Ley 21.740, fiscalización y vigilancia de la DGA](https://dga.mop.gob.cl/uploads/sites/13/2024/06/Ley-21.740.pdf) | 2025 | ✅ texto | [PDF](https://dga.mop.gob.cl/uploads/sites/13/2024/06/Ley-21.740.pdf) | [1212671](https://www.bcn.cl/leychile/navegar?idNorma=1212671) |
| [Ley 21.671, entrada en vigencia de decretos de escasez](https://dga.mop.gob.cl/uploads/sites/13/2024/06/ley-21.671.pdf) | 2024 | ✅ texto | [PDF](https://dga.mop.gob.cl/uploads/sites/13/2024/06/ley-21.671.pdf) | [1203876](https://www.bcn.cl/leychile/navegar?idNorma=1203876) |
| [Ley 21.586, inscripción y perfeccionamiento de derechos](https://dga.mop.gob.cl/uploads/sites/13/2024/06/ley_21586_2023.pdf) | 2023 | ✅ texto | [PDF](https://dga.mop.gob.cl/uploads/sites/13/2024/06/ley_21586_2023.pdf) | [1194150](https://www.bcn.cl/leychile/navegar?idNorma=1194150) |
| [Ley 21.435, reforma al Código de Aguas](https://dga.mop.gob.cl/uploads/sites/13/2023/07/ley_21435.pdf) | 2022 | ✅ texto | [PDF](https://dga.mop.gob.cl/uploads/sites/13/2023/07/ley_21435.pdf) | [1174443](https://www.bcn.cl/leychile/navegar?idNorma=1174443) |
| [Ley 21.064, fiscalización y sanciones](https://dga.mop.gob.cl/uploads/sites/13/2023/07/LEY-21064_27-ENE-2018.pdf) | 2018 | ✅ texto | [PDF](https://dga.mop.gob.cl/uploads/sites/13/2023/07/LEY-21064_27-ENE-2018.pdf) | [1114175](https://www.bcn.cl/leychile/navegar?idNorma=1114175) |
| [D.S. 53/2025, derechos no extractivos o in situ](https://dga.mop.gob.cl/uploads/sites/13/2024/10/APRUEBA-EL-REGLAMENTO-A-QUE-SE-REFIERE-EL-ARTICULO-129-BIS-1o-A-DEL.pdf) | 2025 | ✅ texto | [PDF](https://dga.mop.gob.cl/uploads/sites/13/2024/10/APRUEBA-EL-REGLAMENTO-A-QUE-SE-REFIERE-EL-ARTICULO-129-BIS-1o-A-DEL.pdf) | [1214648](https://www.bcn.cl/leychile/navegar?idNorma=1214648) |
| [D.S. 50/2023, información de glaciares y nieves](https://dga.mop.gob.cl/uploads/sites/13/2024/06/Decreto_supremo_50_2023.pdf) | 2023 | ✅ texto | [PDF](https://dga.mop.gob.cl/uploads/sites/13/2024/06/Decreto_supremo_50_2023.pdf) | [1200021](https://www.bcn.cl/leychile/navegar?idNorma=1200021) |
| [D.S. 51/2023, fondo de investigación en recursos hídricos](https://dga.mop.gob.cl/uploads/sites/13/2024/06/Decreto_supremo_51_2023.pdf) | 2023 | ✅ texto | [PDF](https://dga.mop.gob.cl/uploads/sites/13/2024/06/Decreto_supremo_51_2023.pdf) | [1199915](https://www.bcn.cl/leychile/navegar?idNorma=1199915) |
| [D.S. 58/2023, planes estratégicos de recursos hídricos](https://dga.mop.gob.cl/uploads/sites/13/2024/06/Decreto_supremo_58_2023.pdf) | 2023 | ✅ texto | [PDF](https://dga.mop.gob.cl/uploads/sites/13/2024/06/Decreto_supremo_58_2023.pdf) | [1199798](https://www.bcn.cl/leychile/navegar?idNorma=1199798) |
| [D.S. 52/2023, coordinación de programas de investigación](https://dga.mop.gob.cl/uploads/sites/13/2024/06/res_2602_2023.pdf) | 2023 | ✅ texto | [PDF](https://dga.mop.gob.cl/uploads/sites/13/2024/06/res_2602_2023.pdf) | [1197604](https://www.bcn.cl/leychile/navegar?idNorma=1197604) |
| [D.S. 53/2020, monitoreo de extracciones efectivas](https://dga.mop.gob.cl/uploads/sites/13/2024/08/decreto_53_2020.pdf) | 2020 | ⚠️ OCR | [PDF](https://dga.mop.gob.cl/uploads/sites/13/2024/08/decreto_53_2020.pdf) | [1150576](https://www.bcn.cl/leychile/navegar?idNorma=1150576) |
| [D.S. 50/2015, obras hidráulicas mayores](https://dga.mop.gob.cl/uploads/sites/13/2023/07/DECRETO-MOP-N-50-DEL-13-01-2015-APRUEBA-REGLAMENTO-OOMM.pdf) | 2015 | ⚠️ OCR | [PDF](https://dga.mop.gob.cl/uploads/sites/13/2023/07/DECRETO-MOP-N-50-DEL-13-01-2015-APRUEBA-REGLAMENTO-OOMM.pdf) | [1085618](https://www.bcn.cl/leychile/navegar?idNorma=1085618) |
| [D.S. 203/2013, aguas subterráneas](https://dga.mop.gob.cl/uploads/sites/13/2023/07/Reglamento_Aguas_Subterraneas.pdf) | 2013 | ⚠️ OCR | [PDF](https://dga.mop.gob.cl/uploads/sites/13/2023/07/Reglamento_Aguas_Subterraneas.pdf) | [1060095](https://www.bcn.cl/leychile/navegar?idNorma=1060095) |
| [D.S. 14/2012, caudal ecológico mínimo](https://dga.mop.gob.cl/uploads/sites/13/2023/07/Reglamento_Caudal_Ecologico.pdf) | 2012 | ⚠️ OCR | [PDF](https://dga.mop.gob.cl/uploads/sites/13/2023/07/Reglamento_Caudal_Ecologico.pdf) | [1053200](https://www.bcn.cl/leychile/navegar?idNorma=1053200) |
| [D.S. 177/2012, usos no contemplados en la tabla de equivalencia](https://dga.mop.gob.cl/uploads/sites/13/2024/06/decreto_177_2012-1.pdf) | 2012 | ⚠️ OCR | [PDF](https://dga.mop.gob.cl/uploads/sites/13/2024/06/decreto_177_2012-1.pdf) | [1041160](https://www.bcn.cl/leychile/navegar?idNorma=1041160) |
| [D.S. 189/2010, artículo 129 bis 21 del Código de Aguas](https://dga.mop.gob.cl/uploads/sites/13/2024/06/DTO-189_06-DIC-2010.pdf) | 2010 | ✅ texto | [PDF](https://dga.mop.gob.cl/uploads/sites/13/2024/06/DTO-189_06-DIC-2010.pdf) | [1020551](https://www.bcn.cl/leychile/navegar?idNorma=1020551) |
| [D.S. 138/2009, operación de embalses ante crecidas](https://dga.mop.gob.cl/uploads/sites/13/2024/06/DTO-138_06-FEB-2010.pdf) | 2009 | ✅ texto | [PDF](https://dga.mop.gob.cl/uploads/sites/13/2024/06/DTO-138_06-FEB-2010.pdf) | [1010784](https://www.bcn.cl/leychile/navegar?idNorma=1010784) |
| [D.S. 743/2005, tabla de equivalencia caudales/usos](https://dga.mop.gob.cl/uploads/sites/13/2024/06/DTO-743_16-DIC-2005.pdf) | 2005 | ✅ texto | [PDF](https://dga.mop.gob.cl/uploads/sites/13/2024/06/DTO-743_16-DIC-2005.pdf) | [245204](https://www.bcn.cl/leychile/navegar?idNorma=245204) |
| [D.S. 1.220/1997, catastro público de aguas](https://dga.mop.gob.cl/uploads/sites/13/2024/06/DTO-1220_25-JUL-1998.pdf) | 1997 | ✅ texto | [PDF](https://dga.mop.gob.cl/uploads/sites/13/2024/06/DTO-1220_25-JUL-1998.pdf) | [121902](https://www.bcn.cl/leychile/navegar?idNorma=121902) |
| [D.S. 187/1983, registro de organizaciones de usuarios](https://dga.mop.gob.cl/uploads/sites/13/2024/06/DTO-187_28-JUN-1983-1.pdf) | 1983 | ✅ texto | [PDF](https://dga.mop.gob.cl/uploads/sites/13/2024/06/DTO-187_28-JUN-1983-1.pdf) | [10657](https://www.bcn.cl/leychile/navegar?idNorma=10657) |

### B — Criterios y manuales (42 documentos)

Incluye los manuales de la DGA (Administración de Recursos Hídricos,
Conservación, Fiscalización, hidromensores, bocatomas, modificación de cauces) y
las resoluciones que fijan criterios técnicos: 2.115/2024, 1.672/2020,
2.600/2022, 1.655/2022, 1.482/2022, 1.104/2022, 1.331/2022, 1.800/2010,
2.132/2016, 1.360/2021, 414/2023, 415/2023, 2.356/2023, 97/2024, 2.094/2024,
2.100/2024, 2.116/2024, 734/2024, 2.193/2024, 2.903/2026, 281/2026, 298/2026,
3.027/2025 y 3.183/2026, entre otras.

No cargar B antes de medir A. Varias de estas resoluciones modificar o dejar sin
efecto a otras; el orden importa y el chat podría citar una versión derogada.

### C — Circulares y actos de procedimiento (52 documentos)

Las 37 circulares y las resoluciones transitorias (suspensión de plazos por
COVID, prórrogas, notificaciones, manuales de multas). Son útiles para preguntas
de trámite, pero no para preguntas sobre el territorio o los datos del visor.
Cargarlas solo después de detectar demanda real en `admin.unanswered_questions`.

### D — Histórico y referencia (8 documentos)

Leyes modificatorias antiguas (20.017, 20.099, 20.411, 20.491), la prórroga
21.727, el DFL 2.603/1979, la Constitución y el D.S. 40/2012 del SEIA (ya está en
`norms.json`). No duplicar.

## Problemas detectados en la página

1. **La sección “Leyes” no contiene solo leyes.** Incluye la Resolución DGA
   Exenta N° 3.183/2026 y la Constitución. El catálogo lo marca con una nota.
2. **Cinco reglamentos del núcleo son escaneos sin capa de texto:**
   `ds-53-2020`, `ds-50-2015`, `ds-203-2013`, `ds-14-2012` y `ds-177-2012`.
   El pipeline RAG no hace OCR: los va a rechazar con `needs_ocr`. Opciones:
   - descargar la versión de BCN, que sí trae texto, o
   - aplicar OCR antes de subirlos.
3. **Duplicados:** las tres resoluciones de la tabla de duplicados. El catálogo
   conserva una sola entrada por URL.
4. **Títulos poco descriptivos:** varios decretos solo dicen “Decreto Supremo
   N° 189, de 2010, de Ministerio de Obras Públicas”. El título real está en el
   PDF; el catálogo lo deja con el texto de la página y una nota para revisarlo.
5. **Número de archivo que no coincide:** la Resolución DGA N° 2.682/2022 se
   descarga como `Resolucion-2686-2022.pdf`. Confirmar el número al abrirla.
6. **Descarga masiva pesada:** el ZIP de “Normativa de Aguas” supera los 100 MB.
   Si se corta, conviene bajar por documento o reanudar con `curl -C -`.

## Cómo se compara con `rag/legal/norms.json`

El listado curado del chat tenía 21 normas y no incluía los reglamentos
estructurales de la DGA. Se actualizó a **39 normas**:

- Se agregaron 18 normas: leyes 21.841, 21.740, 21.671 y 21.586; y los decretos
  53/2025, 58/2023, 53/2020, 50/2015, 203/2013, 14/2012, 1.220/1997, 187/1983,
  743/2005, 177/2012, 189/2010, 138/2009, 51/2023 y 52/2023.
- Se actualizó el D.S. 50/2023 de glaciares con `idNorma=1200021` y fecha
  2024-01-11; antes estaba sin ID.
- Se corrigió el **D.S. 50 de servicios sanitarios rurales**: estaba rotulado
  como 2015 con `idNorma=1150724`. La ficha de BCN corresponde al **Decreto 50
  de 2020** (publicado el 19-10-2020, promulgado en 2019), no al D.S. 50/2015 de
  obras mayores. Ahora el slug es
  `ds-50-2020-reglamento-servicios-sanitarios-rurales`.
- Quedan 4 fichas por resolver: D.S. 144, 145 y 146 de 2009 (calidad de aguas,
  sedimentos y biota) y la Ley 20.998 de servicios sanitarios rurales. No están
  en la página de la DGA.

El catálogo DGA también sirve para detectar que faltaban estas normas en el
listado de agua. No se agregaron las leyes modificatorias antiguas ni los
manuales: primero hay que validar el núcleo.

## Estructura de carga recomendada

```
rag/inbox/legal/dga/
  leyes/
    dfl-1122-codigo-de-aguas.pdf
    ley-21841-2026.pdf
    ...
  normativa/
    ds-50-2015-obras-mayores.pdf
    ds-203-2013-aguas-subterraneas.pdf
    ...
  circulares/
    circular-dga-1-2025.pdf
    ...
```

Para los cinco escaneos, guardar el texto extraído de BCN como `.txt` o `.md` en
la misma carpeta y declararlo en el manifiesto. El pipeline acepta `.pdf`, `.md`,
`.txt` y `.html`.

### Ejemplo de entrada del manifiesto

```json
{
  "file": "inbox/legal/dga/normativa/ds-50-2015-obras-mayores.pdf",
  "slug": "ds-50-2015-obras-mayores",
  "title": "D.S. N° 50 de 2015, reglamento del artículo 295 del Código de Aguas sobre obras hidráulicas mayores",
  "source_url": "https://dga.mop.gob.cl/uploads/sites/13/2023/07/DECRETO-MOP-N-50-DEL-13-01-2015-APRUEBA-REGLAMENTO-OOMM.pdf",
  "publisher": "Dirección General de Aguas (MOP)",
  "license": "Documento oficial DGA/MOP; uso con atribución. No redistribuir el PDF.",
  "language": "es",
  "published_at": "2015-12-19",
  "copyright_cleared": true,
  "tags": ["normativa", "dga", "agua", "obras-hidraulicas", "obras-mayores"]
}
```

> `copyright_cleared` debe quedar en `true` solo si el uso está autorizado. La
> autorización de uso del corpus legal con BCN sigue pendiente; para los
> documentos de la DGA, citar la fuente y no redistribuir el PDF.

## Cómo cargar una norma de prueba

1. Copiar el PDF a `rag/inbox/legal/dga/normativa/`.
2. Agregar la entrada al manifiesto o subirla por `/admin.html` → **RAG**.
3. Verificar que el PDF tenga texto:

```bash
pdftotext -f 1 -l 3 rag/inbox/legal/dga/normativa/ds-50-2015-obras-mayores.pdf - | head
```

Si no devuelve texto, es un escaneo: no lo cargues todavía.

4. Ingerir solo ese documento:

```bash
node --env-file=.env.staging scripts/ingest_docs.mjs \
  --only ds-50-2015-obras-mayores
```

5. Verificar en la base:

```sql
SELECT slug, status, page_count, created_at
FROM rag.documents
WHERE slug = 'ds-50-2015-obras-mayores';

SELECT count(*) AS chunks
FROM rag.chunks c
JOIN rag.documents d ON d.document_id = c.document_id
WHERE d.slug = 'ds-50-2015-obras-mayores';
```

6. Hacer una pregunta de control al chat y revisar que cite la norma correcta.
7. Solo entonces cargar el resto del núcleo, de a uno o en lotes pequeños.

### En el VPS

```bash
cd /srv/woll
deploy/vps/compose.sh run --rm -T --entrypoint node rag-worker \
  scripts/ingest_docs.mjs --only ds-50-2015-obras-mayores
```

## Reglas para no romper la calidad del chat

- **Una norma, una entrada.** No duplicar el mismo texto en `norms.json` y en el
  catálogo DGA.
- **Solo versión vigente.** Si una resolución modifica a otra, cargar la
  modificatoria y la consolidada, no la versión derogada.
- **Núcleo primero.** Medir con el golden set antes de agregar manuales y
  circulares.
- **Trazabilidad.** Cada entrada debe tener `source_url`, `publisher`,
  `published_at` y `tags`; el chat debe poder citar norma y artículo.
- **Sin OCR silencioso.** Un PDF escaneado se rechaza; no se inventa texto.

## Próximos pasos

1. Descargar el ZIP de “Leyes” y el de “Circulares” (son livianos) y el de
   “Normativa de Aguas” por documento si el ZIP completo falla.
2. Cargar el núcleo A, empezando por el Código de Aguas, el D.S. 50/2015 y el
   D.S. 203/2013.
3. Para los cinco escaneos, obtener la versión BCN en texto o aplicar OCR.
4. Medir con `npm run eval:rag` y el golden set.
5. Recién después evaluar B y C.
