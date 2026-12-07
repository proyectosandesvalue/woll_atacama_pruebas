# Spec 51-C — API de agregados y RBAC

| Campo | Valor |
|---|---|
| **Sprint (ROADMAP)** | 51-C |
| **Estado de la spec** | CERRADA (local) |
| **Tamaño** | Mediano (6 h) |
| **Dependencias** | 51-B, 26-M.5 (roles), 31 (feedback) |
| **Última revisión** | 2026-12-07 |

> **Qué es esta spec.** Expone los eventos crudos como agregados para el panel,
> con acceso exclusivo del `owner`, rangos acotados y supresión de celdas
> pequeñas. No existe endpoint de filas crudas.

---

## 1. Objetivo

Entregar al panel las métricas necesarias para decidir producto: visitantes,
páginas, países, ciudades, consultas, temas, tools, latencia, abstención y
feedback. El cálculo se hace en PostgreSQL al consultar; el cliente nunca
recibe hashes, IP ni eventos individuales.

## 2. Alcance

**Dentro**

- `GET /api/admin/analytics?range=24h|7d|30d` y `range=custom&from=&to=`.
- RBAC `owner` aplicado en el servidor (`/api/admin/analytics`).
- Totales: pageviews, visitantes, sesiones, chats, visitantes del chat,
  consultas por visitante, preguntas/minuto promedio y pico, abstención,
  latencia p50/p95, feedback positivo/negativo.
- Serie por hora (24 h) o día (resto) en `America/Santiago`.
- Top páginas, países, ciudades de Chile, dominios, intents, pipelines, tools
  y motivos de feedback negativo.
- Supresión de ciudades con menos de 5 visitas → “otros”.
- Rango máximo de 90 días y validación de fechas.

**Fuera**

- Exportación CSV (51-D).
- Eventos crudos, hashes, IP o preguntas.
- Agregados materializados o históricos mayores a 90 días.

## 3. Contrato

```json
{
  "range": { "range": "7d", "from": "...", "to": "...", "unit": "day" },
  "totals": {
    "pageviews": 0, "visitors": 0, "sessions": 0, "chats": 0,
    "chatVisitors": 0, "chatsPerVisitor": 0,
    "questionsPerMinuteAvg": 0, "questionsPerMinutePeak": 0,
    "abstentionRate": 0, "latencyP50": 0, "latencyP95": 0,
    "feedbackUp": 0, "feedbackDown": 0
  },
  "series": { "labels": [], "pageviews": [], "visitors": [], "chats": [] },
  "topPages": [], "topCountries": [], "topCities": [],
  "topDomains": [], "topIntents": [], "topPipelines": [], "topTools": [],
  "feedbackReasons": [], "generatedAt": "..."
}
```

Errores: `400` rango inválido, `401` sin sesión, `403` rol insuficiente,
`503` PostgreSQL no disponible.

## 4. Criterios de aceptación

| # | Dado | Cuando | Entonces | Verificación |
|---|---|---|---|---|
| CA-1 | Owner autenticado | Consulta 7 d | Recibe agregados y serie | test API |
| CA-2 | Editor autenticado | Consulta el endpoint | Recibe 403 | test RBAC |
| CA-3 | Rango `90d` o fechas inválidas | Consulta | Recibe 400 | test |
| CA-4 | Ciudad con 3 visitas | Consulta | Se agrupa en “otros”, sin valor exacto | test |
| CA-5 | Feedback `down` | Consulta | Se ven motivos agregados | test |
| CA-6 | Rango 24 h | Consulta | La serie usa buckets por hora | test |
| CA-7 | Sin PostgreSQL | Consulta | Recibe 503 sin romper el panel | test |

## 5. Implementación

- `server/handlers/admin-analytics.js`
- `server/routes/admin-analytics.js`
- `server/admin/roles.js` (`/api/admin/analytics` → `owner`)
- `server/handlers/__tests__/admin-analytics.test.js`
- `server/__tests__/admin-rbac.test.js`

## 6. Cierre

- Horas reales: ~5 h.
- Desvíos: el feedback se une por `response_id` con `chat.feedback`; no se
  duplica en `analytics.chat_events`.
- Lecciones: conviene devolver `generatedAt` y el rango resuelto para que el
  panel pueda cachear y exportar sin recalcular.
