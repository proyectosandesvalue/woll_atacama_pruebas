# Spec 51 — Analítica de uso y decisiones

| Campo | Valor |
|---|---|
| **Sprint (ROADMAP)** | 51 |
| **Estado de la spec** | CERRADA |
| **Tamaño** | Grande (28 h) |
| **Dependencias** | 26 (VPS), 31 (logs/observabilidad), 31-D (feedback), 32 (privacidad), 50 (demanda) |
| **Última revisión** | 2026-12-07 |

> **Qué es esta spec.** Define la analítica first-party del visor y del chat para
> tomar decisiones de producto: visitantes, páginas, países/ciudades, consultas,
> temas, ritmo por minuto y feedback. No guarda IP en claro, cookies ni el texto
> de las preguntas. Cada tramo tendrá su propia spec al empezar.

---

## 1. Objetivo y métricas de éxito

Hoy no existe una medición de uso del visor ni del chat: solo quedan logs de
contenedor con rotación, las preguntas **sin respuesta** y las valoraciones del
chat. Esta épica agrega una captura first-party, agregados y una vista
**Métricas** en el panel, sin enviar datos a un servicio externo.

| Métrica de éxito | Línea base | Meta | Cómo se mide |
|---|---|---|---|
| Pageviews públicos medidos | No hay | 100 % de sesiones con JS en páginas públicas | `analytics.page_views` vs logs de Nginx en una muestra |
| Consultas de chat medidas | No hay | 100 % de respuestas 200 del chat | `analytics.chat_events` vs logs de `/api/chat` |
| Latencia añadida al chat | — | p95 ≤ 5 ms | Comparar timing del chat antes/después |
| Panel de métricas | No hay | p95 < 2 s para 7 días | Medición del endpoint en VPS |
| Datos personales | — | 0 IP en claro, 0 texto de pregunta, 0 cookies | Test + revisión de tabla |
| Cobertura de ciudad en Chile | No hay | ≥ 80 % de visitas CL con región/ciudad resuelta | Consulta de agregados |
| Disponibilidad del visor | 100 % | Sin cambios por la analítica | Smoke y logs de error |

Decisiones que habilita:

| Métrica | Decisión |
|---|---|
| Visitantes, páginas y referrers | Dónde promover el visor y qué contenido priorizar |
| País, región y ciudad | Difusión regional, alianzas y contenido local |
| Consultas y preguntas/minuto | Capacidad, horarios punta y límites del chat |
| Temas/intents/tools top | Prompts, tools, capas y documentos que faltan |
| Feedback y abstención | Calidad de respuestas y prioridades de mejora |

## 2. Alcance

**Dentro del alcance**

- Captura de pageviews en páginas públicas (`/`, `/geodatos.html`, `/visor`,
  `/chat`, páginas legales y ayuda).
- Visitantes únicos diarios y sesiones con hash; sin cookies.
- País, región y ciudad desde una base GeoIP local; sin llamadas externas.
- Eventos de chat con ruta, tier, dominio, intent, pipeline, tools, latencia,
  estado y abstención. **Sin texto de la pregunta.**
- Agregados por minuto/hora/día y zona `America/Santiago`.
- Vista **Métricas** owner-only: tarjetas, serie temporal, países/ciudades,
  páginas, temas/tools, feedback, filtros y exportación CSV.
- Retención, purga y política de privacidad actualizadas.
- Feature flag para activar/desactivar la captura sin tocar el visor.

**Fuera del alcance**

- Guardar preguntas completas o conversaciones.
- Cookies, consentimiento o identificadores persistentes.
- Visitantes únicos mensuales o atribución entre dispositivos.
- Analítica de páginas de administración o de usuarios del panel.
- Servicios externos (Umami, Plausible, Google Analytics) o píxeles.
- Geolocalización exacta, coordenadas o datos individuales.
- Tiempo real por WebSocket, alertas de marketing, A/B testing.
- Perfiles públicos de usuario o cuentas del visor.

## 3. Invariantes

| # | Invariante | Cómo se comprueba |
|---|---|---|
| INV-1 | La analítica nunca bloquea ni rompe el visor o el chat | Captura fail-open; tests con endpoint/DB caídos; smoke |
| INV-2 | No se guarda IP en claro, cookie, pregunta ni historial | Revisión de esquema, tests y consulta a la tabla |
| INV-3 | Solo el `owner` accede a los agregados | Test RBAC de `/api/admin/analytics` |
| INV-4 | No se exponen celdas con menos de 5 visitantes | Test de supresión y revisión de la API |
| INV-5 | No se agregan scripts, fuentes ni servicios externos | CSP y test estático de la página |
| INV-6 | La solución es portable al VPS; GeoIP es local | Compose/VPS sin dependencia de Vercel |
| INV-7 | La captura se puede apagar sin migración | `ANALYTICS_ENABLED=0` y smoke |

## 4. Decisiones arquitectónicas

| Decisión | ADR | Estado |
|---|---|---|
| Analítica first-party, sin cookies, agregada y con retención | `029-analitica-first-party-privacidad.md` | Aceptada |
| GeoIP local con DB-IP Lite City; MaxMind GeoLite2 opcional si se necesita más precisión | ADR 029 | Aceptada |
| Visitante único diario por hash; sin único mensual | ADR 029 | Aceptada |
| Temas desde el clasificador (`domain`/`intent`/`pipeline`), sin texto | ADR 029 | Aceptada |
| Vista owner-only en el panel; no servicio externo | ADR 029 | Aceptada |

## 5. Spike (fase 0)

| Pregunta | Opciones | Criterio | Tiempo | Salida |
|---|---|---|---|---|
| ¿Cómo resolver ciudad sin servicio externo? | DB-IP Lite City / MaxMind GeoLite2 City / solo país-región | Precisión en Chile, licencia, tamaño, actualización mensual, sin llamada por request | 2 h | ADR 029 y decisión de DB |

El spike no produce código de producción. **Default: DB-IP Lite City** (gratuita,
sin cuenta, MMDB, CC BY 4.0 con atribución). Si la cobertura o precisión en
Atacama no alcanza, se cambia a MaxMind GeoLite2 City con cuenta gratuita y
`MAXMIND_LICENSE_KEY`; el lector MMDB es el mismo.

## 6. Mapa de tramos

| Tramo | Nombre | Horas | Depende de | Reversión | Spec | Estado |
|---|---|---:|---|---|---|---|
| 51-A | Esquema `analytics` + GeoIP + flag | 6 | spike | Migración aditiva; flag off | `51-A-esquema-y-geoip.md` | CERRADA (local) |
| 51-B | Captura de pageviews y eventos de chat | 6 | 51-A | Flag off; endpoint 204 | `51-B-captura-pageviews-chat.md` | CERRADA (local) |
| 51-C | API de agregados y RBAC | 6 | 51-B | Endpoint off; vista oculta | `51-C-api-agregados-rbac.md` | CERRADA (local) |
| 51-D | Vista Métricas, filtros y CSV | 6 | 51-C | Ocultar vista | `51-D-vista-metricas-csv.md` | CERRADA (local) |
| 51-E | Privacidad, retención, docs y VPS | 4 | 51-D | Flag off; purga | `51-E-privacidad-retencion-vps.md` | CERRADA |

Cada tramo deja el sistema funcionando y desplegable. El primero crea el
esqueleto; el resto ensancha sin romper la captura.

## 7. Criterios de aceptación del sprint completo

| # | Dado | Cuando | Entonces | Verificación |
|---|---|---|---|---|
| CA-1 | Visor público con JS | Carga una página pública | Se registra un pageview sin bloquear la página | test + manual |
| CA-2 | Visitante | Navega varias páginas el mismo día | Cuenta como un visitante diario y varias páginas | SQL agregado |
| CA-3 | IP de Chile | Se captura el evento | País/región/ciudad se resuelven localmente; si no hay DB, ciudad nula | test GeoIP |
| CA-4 | Consulta de chat respondida | Termina el handler | Se registra ruta, tier, dominio, intent, tools, latencia y estado; sin texto | test handler |
| CA-5 | Owner | Abre **Métricas** | Ve visitantes, páginas, chat, preguntas/min, países/ciudades, temas y feedback | manual + test UI |
| CA-6 | Owner | Filtra 24 h, 7 d o 30 d | Los agregados y la serie respetan el rango y `America/Santiago` | test API |
| CA-7 | Editor | Intenta `/api/admin/analytics` | Recibe `403`; no ve el menú | test RBAC |
| CA-8 | Evento de hace 91 días | Corre la purga | Se elimina; los agregados históricos no contienen filas crudas | test retención |
| CA-9 | `ANALYTICS_ENABLED=0` | Visor/chat funcionan | No se insertan eventos y no hay errores | smoke |
| CA-10 | Dataset de prueba | Se consulta una ciudad con <5 visitantes | Se agrupa en “otros”, no se muestra el valor exacto | test API |

## 8. Puertas entre tramos

- [ ] `npm test` y lint limpios.
- [ ] Invariantes comprobados.
- [ ] Revisión de privacidad del tramo.
- [ ] Migración idempotente y grants correctos.
- [ ] Smoke en VPS con la captura apagada y encendida.
- [ ] Re-estimación del resto.

## 9. Riesgos

| Riesgo | Prob. | Impacto | Mitigación |
|---|---|---|---|
| Cambio de política de privacidad sin revisión legal | Media | Alto | No activar hasta actualizar `privacidad.html` y `RETENTION.md` |
| GeoIP con `GEO_PROVIDER=none` y sin DB | Media | Medio | Fallback país/región por headers; ciudad nula |
| Base GeoIP grande/desactualizada | Media | Medio | Archivo en `data/` fuera de git, actualización mensual, checksum y validación MMDB |
| Ciudad de DB-IP Lite con menor precisión | Media | Medio | Métrica de cobertura; si no alcanza, cambiar a MaxMind GeoLite2 |
| Spam al endpoint público | Media | Medio | Rate limit, whitelist de páginas, validación y descarte |
| Visitantes únicos inexactos | Alta | Bajo | Documentar “visitante diario”, no mensual |
| Crecimiento de tablas | Baja | Medio | Retención 90 días y purga probada |
| Costo de agregados en VPS | Baja | Medio | Índices, consultas acotadas y agregados si crece el tráfico |

## 10. Preguntas abiertas

| # | Pregunta | Default propuesto | Impacto | ¿Bloquea? |
|---|---|---|---|---|
| M1 | ¿DB-IP Lite o MaxMind GeoLite2 para ciudad? | DB-IP Lite por defecto; MaxMind si la cobertura no alcanza | Sin DB de ciudad, ciudad nula | no |
| M2 | ¿Revisión legal de la política de privacidad? | Actualizar `privacidad.html`/`RETENTION` y revisar Ley 21.719 | No activar en producción sin revisión | sí para producción |
| M3 | ¿Taxonomía de temas? | Reusar `domain`/`intent`/`pipeline` del clasificador; “sin_clasificar” si falta | Menos detalle en “qué preguntan” | no |
| M4 | ¿Visitante único mensual? | No; solo diario | Requiere cookie/consentimiento | no |
| M5 | ¿Retención de eventos crudos? | 90 días; agregados a definir | Más historial vs más datos | no |
| M6 | ¿Supresión de celdas pequeñas? | <5 → “otros” | Privacidad | no |
| M7 | ¿Incluir páginas legales? | Sí, solo pageviews | Cobertura de tráfico | no |
| M8 | ¿Incluir chat rechazado por rate limit? | No; solo respuestas 200 | “Consultas” mide uso real | no |

## 11. Reversión global y promoción

- **Desactivar:** `ANALYTICS_ENABLED=0` apaga script y endpoint; la vista queda
  visible con datos vacíos o se oculta. Las tablas se conservan y se purgan.
- **Promoción:** migración → variables → código → vista, según ADR 004.
- **Datos:** no se borra nada irreversible durante el sprint; la purga es
  posterior y con `--dry-run`.
- **Privacidad:** la captura no se enciende en producción hasta que la política
  publicada y la retención estén actualizadas.

## 12. Documentos a actualizar

`ROADMAP.md`, `CHANGELOG.md`, `ARCHITECTURE.md`, `DEV_GUIDE.md`, `README.md`,
`docs/RETENTION.md`, `privacidad.html`, `.env.example`, ADR 029 y las specs de
cada tramo. `CONTRACT.md` solo si se formaliza la regla de “sin cookies ni
texto de preguntas”.

## 13. Puntos de integración

- **31:** reutiliza `getClientIp`, `getCountryFromRequest`, logs y salud.
- **31-D/50:** feedback y preguntas sin respuesta complementan los temas.
- **Chat:** `server/handlers/chat.js` ya tiene `classification`, `route`,
  `tier`, `pipeline`, tools y `sessionId`; el evento de chat reutiliza esos
  campos sin el texto.
- **Panel:** `admin.html`, `js/admin/main.js`, `js/admin/api.js`, Chart.js
  vendorizado en `js/lib/chart.js/chart.umd.min.js`.
- **VPS:** GeoIP local, retención y smoke; sin servicio externo.

## 14. Cierre

- Fecha de cierre: 2026-12-07 (local y VPS).
- Horas reales por tramo: 51-A ~2 h, 51-B ~4 h, 51-C ~5 h, 51-D ~6 h,
  51-E ~4 h.
- Desvíos y lecciones: la épica se ejecutó completa en una sesión; DB-IP Lite
  evitó cuenta y credenciales. La captura se activó en el VPS con la base
  GeoIP local y una sal propia. El CSV se resolvió en el cliente para no
  agregar un endpoint de exportación. El release detectó un `ON CONFLICT`
  incompatible con el índice único parcial; se corrigió con
  `ON CONFLICT DO NOTHING` antes del cierre.
- Verificación VPS: migración `083` aplicada, pageview `204` con inserción real,
  GeoIP CL/región/ciudad, evento de chat con tools/latencia, `/api/admin/analytics`
  sin sesión `401` y purga dry-run sin errores.
