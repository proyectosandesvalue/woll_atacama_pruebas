# Spec 51-B — Captura de pageviews y eventos de chat

| Campo | Valor |
|---|---|
| **Sprint (ROADMAP)** | 51-B |
| **Estado de la spec** | CERRADA (local) |
| **Tamaño** | Mediano (6 h) |
| **Dependencias** | 51-A, 26 (VPS), 31 (request context) |
| **Última revisión** | 2026-12-07 |

> **Qué es esta spec.** Conecta el esquema de 51-A con el uso real: un
> pageview por carga de página pública y un evento por respuesta 200 del chat.
> No guarda IP, cookies, user-agent ni texto de preguntas.

---

## 1. Objetivo

Registrar el uso del visor y del chat sin afectar la experiencia. La captura
debe ser fail-open: si el endpoint, la base o la GeoIP fallan, la página y el
chat siguen funcionando.

## 2. Alcance

**Dentro**

- `POST /api/analytics/pageview` público, body máximo 2 KB, respuesta `204`.
- Allowlist de páginas públicas, normalización sin query string ni hash.
- Respeto de `DNT`, descarte de bots y rate limit por visitante hasheado.
- `js/analytics.js`: path, sesión de pestaña en `sessionStorage` y referrer.
- `recordChatEvent()` al cerrar una respuesta 200 del chat (router y
  orquestador), sin bloquear la respuesta.
- Campos del chat: ruta, tier, dominio, intent, pipeline, tools, latencia,
  estado y abstención.
- Tests de endpoint, flags, DNT, bots, página inválida, rate limit y fallo de
  base.

**Fuera**

- Agregados y panel (51-C/51-D).
- Texto de la pregunta, historial o argumentos de tools.
- Cookies, identificadores persistentes o visitante mensual.
- Captura de páginas de administración.

## 3. Contrato

### 3.1 Endpoint público

```http
POST /api/analytics/pageview
Content-Type: application/json

{ "page": "/visor", "session": "uuid-de-pestaña", "referrer": "https://..." }
```

- Responde `204` siempre que el request sea válido, incluso si la captura está
  apagada o la BD falla.
- `page` debe pertenecer a `ANALYTICS_PAGES`: `/`, `/geodatos.html`,
  `/index.html`, `/visor`, `/chat`, `/help.html`, `/terminos.html`,
  `/privacidad.html`, `/fuentes.html`.
- `session` se recorta a 80 caracteres y se guarda solo como hash.
- El referrer se reduce a su host; nunca se guarda la URL completa.

### 3.2 Evento de chat

Se escribe después de construir la respuesta y antes de retornar, con
`void recordChatEvent(...)` para no sumar latencia. No se registran respuestas
400/403/429 ni errores. `response_id` es único; un reintento no duplica.

## 4. Criterios de aceptación

| # | Dado | Cuando | Entonces | Verificación |
|---|---|---|---|---|
| CA-1 | Página pública | Carga con JS | Se inserta un pageview con hashes y agregados | test endpoint |
| CA-2 | Misma pestaña | Navega varias páginas | Se guardan varias filas con la misma sesión hasheada | test/SQL |
| CA-3 | `DNT=1` o bot | Envía pageview | No se inserta nada y responde 204 | test |
| CA-4 | `ANALYTICS_ENABLED=0` | Envía pageview | No se inserta nada y responde 204 | test |
| CA-5 | Falta `ANALYTICS_SALT` | Envía pageview | Se desactiva la captura, sin excepción | test |
| CA-6 | Respuesta 200 del chat | Termina el handler | Se registra el evento sin el texto | test handler |
| CA-7 | Base caída | Pageview o chat | El visor/chat funcionan; se loguea warning | test |
| CA-8 | 121 pageviews del mismo visitante en 1 min | Llega el último | Se descarta por rate limit | test |

## 5. Implementación

- `server/handlers/analytics-pageview.js`
- `server/analytics/hash.js`
- `server/analytics/chat-events.js`
- `server/routes/analytics.js`
- `js/analytics.js` cargado en `index.html` y `geodatos.html`
- `server/handlers/chat.js`, `server/routes/chat.js`

## 6. Cierre

- Horas reales: ~4 h.
- Desvíos: la captura del chat se integró en el mismo cierre del handler para
  no duplicar el contexto de clasificación.
- Lecciones: el endpoint público debe responder 204 incluso con errores para
  no ensuciar la consola del navegador ni la red del visor.
