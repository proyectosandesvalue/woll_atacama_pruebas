# Spec 51-D — Vista Métricas, filtros y CSV

| Campo | Valor |
|---|---|
| **Sprint (ROADMAP)** | 51-D |
| **Estado de la spec** | CERRADA (local) |
| **Tamaño** | Mediano (6 h) |
| **Dependencias** | 51-C, 14/15 (panel), 28-A (Chart.js vendorizado) |
| **Última revisión** | 2026-12-07 |

> **Qué es esta spec.** Agrega la vista **Sistema → Métricas** para que el
> owner lea el uso del visor y del chat sin salir del panel. Solo consume
> agregados; no muestra filas crudas ni datos personales.

---

## 1. Objetivo

Hacer accionables los agregados de 51-C: tarjetas de resumen, serie temporal,
tablas de países/ciudades/páginas/temas/feedback, filtros de rango y
exportación CSV. La vista debe ser clara en escritorio y móvil, y coherente con
la navegación existente del panel.

## 2. Alcance

**Dentro**

- Ítem **Métricas** en el grupo **Sistema**, visible solo para `owner`.
- Tarjetas: visitantes, páginas vistas, consultas, preguntas/minuto (pico y
  promedio), abstención y feedback.
- Serie temporal con Chart.js vendorizado (páginas, visitantes y consultas).
- Tablas: países, ciudades de Chile, páginas, temas/tools y feedback.
- Filtro 24 h / 7 d / 30 d y botón de actualización.
- Exportación CSV de los agregados visibles, sin hashes ni datos crudos.
- Estado de carga/error accesible (`role="status"`, `aria-live`).
- Atribución “IP Geolocation by DB-IP” y nota de privacidad.
- Responsive: una columna bajo 980 px y chart de 260 px.

**Fuera**

- Nuevos endpoints o consultas crudas.
- Gráficos interactivos distintos de la serie.
- Exportación a Excel/PDF.
- Métricas de páginas de administración.

## 3. Contrato de UI

| Elemento | ID / selector | Contenido |
|---|---|---|
| Vista | `#view-metrics` | Sección completa, oculta hasta cargar |
| Tarjetas | `#metricsVisitors`, `#metricsPageviews`, `#metricsChats`, `#metricsPeak`, `#metricsAbstention`, `#metricsFeedback` | Números formateados `es-CL` |
| Serie | `#metricsChart` | Chart.js tipo línea, sin animación |
| Tablas | `#metricsCountriesBody`, `#metricsCitiesBody`, `#metricsPagesBody`, `#metricsTopicsBody`, `#metricsFeedbackBody` | Filas agregadas |
| Filtro | `#metricsRange` | `24h`, `7d`, `30d` |
| Acciones | `#metricsRefresh`, `#metricsExport` | Recargar y descargar CSV |
| Estado | `#metricsStatus` | Carga, error o aviso |

El CSV incluye resumen, serie, páginas, países, ciudades, temas y feedback.
Las celdas que comienzan con `=`, `+`, `-` o `@` se prefijan con `'` para
evitar inyección de fórmulas al abrirlo en una planilla.

## 4. Criterios de aceptación

| # | Dado | Cuando | Entonces | Verificación |
|---|---|---|---|---|
| CA-1 | Owner | Abre **Métricas** | Ve tarjetas, serie y tablas con datos del rango | test UI + manual |
| CA-2 | Editor | Inicia sesión | No ve el ítem y no puede abrir la vista | test UI/RBAC |
| CA-3 | Owner | Cambia 24 h/7 d/30 d | La serie y los agregados se recargan | test UI |
| CA-4 | Owner | Pulsa Exportar CSV | Descarga un CSV con agregados y sin hashes | test UI |
| CA-5 | Sin datos | Abre la vista | Ve “—”, tablas vacías y mensajes de vacío | manual |
| CA-6 | Pantalla < 980 px | Abre la vista | Tablas en una columna y chart legible | manual |

## 5. Implementación

- `admin.html` (nav, vista, Chart.js)
- `js/admin/main.js` (`renderMetrics`, `renderMetricsChart`,
  `renderMetricsTable`, `buildMetricsCsv`, `exportMetricsCsv`, `loadMetrics`)
- `js/admin/api.js` (`analyticsOverview`)
- `css/admin.css` (`.metrics-*`)
- `scripts/__tests__/analytics-ui.test.js`

## 6. Cierre

- Horas reales: ~6 h.
- Desvíos: la exportación CSV se resolvió en el cliente con los agregados ya
  cargados; no requirió endpoint nuevo.
- Lecciones: mantener el CSV y la tabla con la misma fuente evita diferencias
  entre lo que se ve y lo que se exporta.
