# ADR 029 — Analítica first-party, sin cookies y con retención

| Campo | Valor |
|---|---|
| Estado | Aceptada |
| Fecha | 2026-12-07 |
| Origen | No había medición de uso del visor ni del chat para decidir producto |
| Relacionado | ADR 005 (VPS), ADR 011 (privacidad y retención), Sprint 31, Sprint 32, Sprint 50, Sprint 51 |

## Contexto

La Plataforma no medía el uso del visor ni del chat. Solo existían tres fuentes
parciales:

1. **Logs de contenedor** con rotación por tamaño: permiten diagnosticar fallas,
   pero no consultar series, ciudades ni temas, y desaparecen en pocas semanas.
2. **`admin.unanswered_questions`**: guarda solo las preguntas que el chat no
   pudo responder.
3. **`chat.feedback`**: guarda valoraciones, pero no la consulta ni su tema.

Sin una medición propia no se puede responder cuántas personas usan el visor,
desde dónde llegan, qué páginas miran, cuántas consultas recibe el chat, en qué
horarios se concentran, qué temas faltan o si las respuestas mejoran. Tampoco
se puede dimensionar capacidad ni priorizar contenidos con evidencia.

La solución debía cumplir tres restricciones:

- **Privacidad:** sin cookies, sin IP en claro, sin texto de preguntas y sin
  identificadores persistentes.
- **Portabilidad:** el VPS es el único destino de producción (ADR 005); no se
  podía depender de Vercel ni de un servicio externo.
- **Costo operativo:** sin un SaaS de analítica, sin píxeles y con una base
  GeoIP local actualizable.

## Alternativas evaluadas

| Alternativa | Por qué se descartó |
|---|---|
| Google Analytics, Umami o Plausible | Agrega un servicio externo, cookies o transferencia de datos a terceros; el VPS queda dependiente de otra cuenta y de su disponibilidad |
| Solo logs de Nginx/API | Rotan, no tienen ciudad, no cruzan pageviews con chat y no permiten series históricas |
| Cookie de visitante persistente | Requiere consentimiento y permite seguimiento entre días; no es necesario para las decisiones de producto |
| Visitante único mensual | Exige un identificador persistente o un modelo estadístico; el costo de privacidad no se justifica |
| Geolocalización por API externa en cada request | Latencia, costo, dependencia y envío de la IP a un tercero |
| Guardar la pregunta y analizarla después | Aumenta el riesgo y el volumen; el clasificador ya entrega dominio, intent y pipeline sin conservar el texto |

## Decisión

1. **Analítica first-party dentro del stack.** El navegador envía un pageview a
   `POST /api/analytics/pageview` y el servidor registra el evento en
   `analytics.page_views`. No hay script de terceros ni píxel.
2. **Sin cookies ni identificadores persistentes.** El visitante se cuenta con
   un HMAC diario de IP + user-agent + sal (`ANALYTICS_SALT`) en la zona
   `America/Santiago`. La sesión de pestaña usa `sessionStorage` y se guarda
   como hash. No se guarda la IP ni el user-agent.
3. **Sin texto de preguntas.** Cada respuesta 200 del chat registra ruta, tier,
   dominio, intent, pipeline, tools, latencia, estado y abstención en
   `analytics.chat_events`. El texto, el historial y los argumentos de las tools
   no se copian.
4. **GeoIP local con DB-IP Lite City por defecto.** El servidor lee un archivo
   MMDB en `data/geoip/city.mmdb` con `mmdb-lib`. No hay llamada externa por
   request. Si la base no existe o la IP no se resuelve, se conserva el país que
   entregan los headers y región/ciudad quedan nulas. MaxMind GeoLite2 City es
   una alternativa opcional con `MAXMIND_LICENSE_KEY` y el mismo lector.
5. **Agregados calculados al consultar.** Las tablas guardan eventos crudos por
   90 días; el panel calcula totales, series, países, ciudades, temas, tools y
   feedback en el momento. No se materializan agregados en el MVP.
6. **Supresión de celdas pequeñas.** Las ciudades con menos de 5 visitas se
   agrupan como “otros”; el panel nunca muestra una celda que permita
   reidentificar a una persona.
7. **Panel owner-only.** La vista **Sistema → Métricas** consume
   `GET /api/admin/analytics`; el gate de rol del servidor exige `owner`. No se
   expone un endpoint de eventos crudos.
8. **Captura apagable y fail-open.** `ANALYTICS_ENABLED=0` desactiva el script y
   el endpoint sin migración. Si falta `ANALYTICS_SALT` o la base falla, no se
   inserta nada y el visor/chat siguen funcionando. El endpoint público responde
   siempre `204`.
9. **Atribución y licencia.** DB-IP Lite City es gratuita, sin cuenta, con
   licencia CC BY 4.0. La vista Métricas incluye el enlace
   “IP Geolocation by DB-IP”. La base se actualiza mensualmente con
   `scripts/update-geoip-city.mjs` y no se versiona.

## Contrato de datos

`analytics.page_views`: `page`, `referrer_host`, `device`, `country`, `region`,
`city`, `visitor_hash`, `session_hash`, `request_id`, `created_at`.

`analytics.chat_events`: `request_id`, `response_id`, `route`, `tier`, `domain`,
`intent`, `pipeline`, `tools_count`, `tool_names`, `latency_ms`, `status`,
`abstained`, `country`, `region`, `city`, `visitor_hash`, `session_hash`,
`created_at`.

Ninguna tabla tiene columna para IP, user-agent, cookie, pregunta o historial.
El schema no se expone por PostgREST y solo `woll_api` tiene grants.

## Consecuencias

**Positivas**

- Decisiones de producto con datos propios, sin depender de un SaaS.
- Cero cookies y cero texto de preguntas; la revisión de privacidad es acotada.
- Consultas acotadas por índices y rango máximo de 90 días.
- La captura se apaga con una variable y no requiere migración.

**Costos y límites**

- El “visitante único” es **diario**, no mensual ni entre dispositivos.
- La ciudad de DB-IP Lite puede ser menos precisa que MaxMind; se acepta y se
  documenta. La cobertura se puede medir con los agregados.
- La base MMDB pesa ~120 MB y debe actualizarse mensualmente en el VPS.
- Al no materializar agregados, el histórico visible se limita a los 90 días de
  eventos crudos. Si se necesita un histórico mayor, se agregará una tabla de
  agregados con su propia retención.
- El evento de chat se escribe después de responder y no bloquea la respuesta;
  en un entorno serverless podría perderse, pero el destino es el VPS.

## Operación

- Variables: `ANALYTICS_ENABLED`, `ANALYTICS_SALT`, `ANALYTICS_RETENTION_DAYS`,
  `GEOIP_CITY_SOURCE`, `GEOIP_CITY_DB` y, solo para el script,
  `MAXMIND_LICENSE_KEY`.
- Actualización de la base: `node scripts/update-geoip-city.mjs` (DB-IP Lite) o
  `--source geolite2`.
- Purga: `npm run retention:run -- --dry-run` y luego sin `--dry-run`; la RPC
  `analytics_purge_retention(90, false)` borra eventos crudos.
- Activación: migración `083`, base GeoIP descargada, sal segura y flag en `1`.
  Ver `docs/DEV_GUIDE.md` §2.17.

## Referencias

- `docs/specs/51-analitica-uso/00-spec-madre.md`
- `db/migrations/083_analytics.sql`
- `server/analytics/geo.js`, `server/analytics/hash.js`,
  `server/analytics/chat-events.js`
- `server/handlers/analytics-pageview.js`, `server/handlers/admin-analytics.js`
- `js/analytics.js`, `admin.html`, `js/admin/main.js`
- `docs/RETENTION.md`, `privacidad.html`
