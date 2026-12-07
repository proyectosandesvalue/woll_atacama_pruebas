# ADR 028 — Valor numérico del píxel Copernicus con Statistical API

| Campo | Valor |
|---|---|
| Estado | Aceptada |
| Fecha | 2026-11-27 |
| Origen | El panel de clic mostraba los componentes RGB del WMS en vez del valor del indicador |
| Relacionado | ADR 005 (VPS), ADR 010 (Nginx), spec 44 (indicadores Copernicus), Sprint 18-G, Sprint 41 |

## Contexto

El visor publica 22 capas Copernicus como WMS visual. Al hacer clic, el panel
de información (`#sidebarInfo`) consultaba `GetFeatureInfo` y mostraba
`out1`, `out2` y `out3`. Esos valores son los canales RGB de la imagen
renderizada, no el índice.

El problema no es matemático. Para calcular NDVI se necesitan las
reflectancias de las bandas B04 y B08 del mismo píxel y la misma fecha. El WMS
entrega el resultado después de aplicar una rampa de color:

```text
B04, B08 → NDVI → rampa de color → PNG/WMS → out1, out2, out3
```

Una vez renderizado, el número NDVI no se puede reconstruir de forma única
desde el color. Tampoco sirve consultar una capa WMS de una sola banda si la
instancia no la tiene configurada.

Se evaluaron dos caminos:

1. **WMS IDE por píxel.** Configurar en Copernicus una capa WMS por índice que
   devuelva una sola banda y consultarla con `GetFeatureInfo`. Se descartó:
   duplica la configuración de cada indicador, depende de una instancia y un
   evalscript externos, agrega latencia y no cubre los índices nuevos sin
   trabajo manual.
2. **Copernicus Statistical API.** Ejecutar un evalscript numérico en el
   servidor, sobre un AOI pequeño, y recibir estadísticas agregadas. Es el
   mismo cálculo que hace Copernicus, pero con un contrato propio y sin
   depender de la instancia WMS.

La API ya se usaba para `get_wms_statistics` (chat) con comuna y rango de
fechas. Faltaba exponerla para un punto y conectarla al panel de clic.

## Decisión

1. **El valor numérico del píxel se obtiene con Statistical API**, no con
   `GetFeatureInfo`. `GetFeatureInfo` queda solo para fecha, nubosidad e ID de
   escena.
2. **Se usa un buffer pequeño, no un píxel único.** El endpoint recibe
   `buffer_m` (5–100 m; default 10 m) y calcula la media del AOI con una
   resolución equivalente a 10 m —convertida a grados para EPSG:4326— e
   intervalo `P1D`. Un buffer de 10 m cubre aproximadamente 20 × 20 m, es
   decir, unos 4 píxeles Sentinel-2. El panel declara que es una media del
   buffer. El rango de un solo día se envía como `[00:00, 00:00 del día
   siguiente)`: Statistical API descarta el último intervalo si no cubre el
   día completo. El histograma deja que la API derive los bordes de los datos;
   fijar bordes enteros hace que la API los interprete como histograma entero
   y rechace la salida `FLOAT32`.
3. **El contrato es un endpoint tipado y cerrado**:
   `GET /api/wms-pixel-value?layer_id=&lat=&lon=&date=&buffer_m=`.
   No acepta URLs, evalscripts ni SQL del cliente. La capa se valida contra el
   catálogo WMS y la fórmula contra `INDEX_SPECS`.
4. **Las credenciales viven solo en el servidor** (`COPERNICUS_CLIENT_ID` y
   `COPERNICUS_CLIENT_SECRET`). El navegador nunca las recibe.
5. **El panel muestra el número y su contexto**: indicador, valor, media del
   buffer, mínimo, máximo, desviación, cantidad de píxeles, fecha y escena. No
   muestra los componentes RGB.
6. **La fecha del número sigue a la imagen visible.** Si el usuario eligió una
   fecha, se usa ese `TIME`. Si no, se usa la fecha que devuelve
   `GetFeatureInfo` para la escena mostrada. Solo si no hay fecha de escena se
   consulta una ventana corta (10 días) y se toma el último dato disponible.
7. **El píxel único exacto queda fuera de alcance.** Si se necesita, se
   implementa con Process API o lectura directa de COG, con su propio ADR y
   presupuesto. No se simula con un buffer más pequeño.
8. **WMS IDE por píxel queda descartado** para este producto. El análisis
   numérico se concentra en Statistical API y en las RPCs tipadas.
9. **Hay caché en memoria** por capa, coordenada redondeada a 5 decimales,
   fecha y buffer, con TTL de 5 minutos y 500 entradas por defecto. No es una
   caché distribuida: en Vercel es por instancia; en el VPS es de proceso.

## Alternativas evaluadas

| Alternativa | Por qué no se adopta |
|---|---|
| **Seguir mostrando `out1..out3`** | Son RGB. No representan el índice y confunden al usuario. |
| **Invertir la rampa de color** | Varios valores del índice comparten color; la inversa no es única y depende de la leyenda. |
| **WMS IDE de una banda por índice** | Duplica configuración, depende de la instancia y no es portable al VPS sin trabajo manual. Descartado por el equipo. |
| **Process API por píxel** | Devuelve el píxel exacto, pero exige otra integración, más cuota y más latencia. Se reserva para cuando el buffer no sea suficiente. |
| **Leer COG en el navegador** | Requiere descargar ventanas de varias bandas, CORS y un lector GeoTIFF; más peso y más complejidad que una llamada al backend. |
| **Calcular el índice en el cliente con las bandas** | El WMS no entrega las bandas crudas; habría que descargar COG. No es viable con la arquitectura actual. |

## Consecuencias

**Positivas**

- El usuario recibe un número real, con fecha y estadísticas, en la barra de
  información.
- La lógica es portable al VPS: no depende de Vercel, de la instancia WMS ni
  del navegador.
- Las fórmulas están versionadas en un solo lugar (`INDEX_SPECS`) y cubren 16
  índices.
- El endpoint es cerrado, validado y con rate limit por IP; no es un proxy
  abierto.
- El chat reutiliza el mismo cliente para AOI, histogramas y umbrales.

**Negativas**

- El valor es una media de buffer, no el píxel único exacto.
- Cada clic consume cuota de Copernicus. Se mitiga con rate limit, caché en
  memoria de 5 min, caché HTTP de 60 s y la posibilidad de una caché
  persistente por capa/fecha en el VPS.
- La latencia puede ser de 1–3 s; el panel muestra un estado de carga.
- Sin `COPERNICUS_CLIENT_ID/SECRET`, el panel informa que el valor no está
  configurado. No hay fallback numérico offline.
- La nubosidad se filtra por escena (`MAXCC`), no con una máscara `SCL` por
  píxel. Una nube fina puede afectar el buffer.

## Disparadores para revisar

Se abre un ADR nuevo si aparece uno de estos:

1. Se exige el **valor de un píxel único exacto** para auditoría o peritaje.
2. El volumen de clics o la cuota de Copernicus hacen necesario un **caché
   persistente** por capa, fecha y celda.
3. Se requiere una **máscara de nubes por píxel** con `SCL` o un modelo de
   calidad del dato.
4. Se necesita **más de un AOI o una comparación entre fechas** en el panel.
5. Se suman índices que requieren bandas o resoluciones no cubiertas por
   `INDEX_SPECS` (por ejemplo, B01/B09/B10 o productos de nivel 3).

## Referencias

- `server/handlers/wms-pixel-value.js` — contrato del endpoint.
- `server/copernicus/statistics.js` — `INDEX_SPECS`, evalscripts y Statistical API.
- `server/copernicus/aoi.js` — buffer de punto y polígonos.
- `server/copernicus/pixel-cache.js` — caché en memoria por punto/fecha.
- `js/utils/wmsFeatureInfo.js` — panel de clic.
- `docs/specs/44-indicadores-copernicus.md` — catálogo de indicadores.
- `docs/integrations/proxy-servicios-externos.md` §5 — GetFeatureInfo y valor numérico.
- `docs/ARCHITECTURE.md` §4.10.
