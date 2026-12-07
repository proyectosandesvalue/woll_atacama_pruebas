# Spec 51-A — Esquema de analítica, GeoIP y feature flag

| Campo | Valor |
|---|---|
| **Sprint (ROADMAP)** | 51-A |
| **Estado de la spec** | CERRADA (local) |
| **Tamaño** | Pequeño-mediano (6 h) |
| **Dependencias** | 51 (madre), 26 (VPS), 31 (request context), 32 (privacidad) |
| **Última revisión** | 2026-12-07 |

> **Qué es esta spec.** Crea el esqueleto de datos y la resolución geográfica.
> No captura pageviews ni eventos de chat todavía; eso es 51-B. Deja el sistema
> desplegable, con la captura apagada y sin cambios visibles en el visor.

---

## 1. Objetivo y contexto

Se necesita una base durable para responder cuántos visitantes llegan, desde
qué país/región/ciudad y cuántas consultas recibe el chat. Los logs actuales
rotan y no tienen ciudad; las tablas de demanda y feedback cubren solo partes.
Este tramo agrega el esquema `analytics`, la resolución GeoIP local y las
variables de entorno, sin activar la captura.

## 2. Alcance

**Dentro**

- Migración `083_analytics.sql` (nombre a confirmar al implementar; la 082 está
  ocupada por `list_documents`).
- Schema `analytics` con tablas `page_views` y `chat_events`.
- Índices, grants y función de purga.
- Módulo GeoIP local y script de actualización de la base.
- Variables `ANALYTICS_ENABLED`, `ANALYTICS_SALT`, `GEOIP_CITY_SOURCE`,
  `GEOIP_CITY_DB`, `MAXMIND_LICENSE_KEY` (solo script) y
  `ANALYTICS_RETENTION_DAYS`.
- Tests de esquema, GeoIP, hashes y purga.

**Fuera**

- Endpoint de pageview y script del navegador (51-B).
- Inserción de eventos de chat (51-B).
- API de agregados y vista del panel (51-C/51-D).
- Política de privacidad publicada (51-E).

## 3. Reglas del CONTRACT que aplican

| Regla | Implicancia |
|---|---|
| §1.1 Estabilidad | La migración es aditiva; la captura queda apagada. |
| §1.3 Un recurso, un lugar | `analytics.*` es la única fuente de eventos agregados; no se duplica en logs. |
| §1.5 Tests | Esquema, GeoIP, hashes y purga con `node:test`. |
| §5.2 RLS/permisos | `analytics` no se expone; grants solo a `woll_api`; sin `anon`/`authenticated`. |
| §4.5 Errores | Si la DB/GeoIP falla, la captura hace fail-open; no rompe el visor. |
| Privacidad | Sin IP en claro, sin cookies, sin texto de preguntas. |

## 4. Contrato de datos / API

### 4.1 Migración

`db/migrations/083_analytics.sql` (idempotente):

```sql
CREATE SCHEMA IF NOT EXISTS analytics;

CREATE TABLE IF NOT EXISTS analytics.page_views (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  page text NOT NULL,
  referrer_host text,
  device text,                 -- desktop | mobile | tablet | unknown
  country text,                -- ISO-3166-1 alpha-2
  region text,
  city text,
  visitor_hash text NOT NULL,  -- hash diario, sin IP
  session_hash text,
  request_id text
);

CREATE TABLE IF NOT EXISTS analytics.chat_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  request_id text,
  response_id uuid,
  route text,                  -- router | orchestrator | fast
  tier integer,
  domain text,
  intent text,
  pipeline text,
  tools_count integer,
  tool_names text[],
  latency_ms integer,
  status integer,
  abstained boolean DEFAULT false,
  country text,
  region text,
  city text,
  visitor_hash text,
  session_hash text
);
```

Índices mínimos:

- `page_views(created_at DESC)`, `page_views(page)`,
  `page_views(country)`, `page_views(visitor_hash, created_at)`.
- `chat_events(created_at DESC)`, `chat_events(domain)`,
  `chat_events(intent)`, `chat_events(route)`, `chat_events(response_id)`.

Grants:

```sql
REVOKE ALL ON SCHEMA analytics FROM PUBLIC, anon, authenticated;
REVOKE ALL ON ALL TABLES IN SCHEMA analytics FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA analytics TO woll_api;
GRANT SELECT, INSERT, DELETE ON ALL TABLES IN SCHEMA analytics TO woll_api;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA analytics TO woll_api;
```

Sin RLS: el schema no se expone por PostgREST y solo `woll_api` accede.

### 4.2 Purga

`public.analytics_purge_retention(p_days int default 90, p_dry_run bool default false)`
elimina filas de ambas tablas con `created_at` anterior al corte y devuelve
conteos. Idempotente, `SECURITY DEFINER`, sin `DELETE` de otros schemas.

### 4.3 GeoIP local

Módulo `server/analytics/geo.js` (a crear):

```js
resolveGeo(ip, headers)
// → { country: "CL"|null, region: "Atacama"|null, city: "Copiapó"|null, source: "dbip"|"geolite2"|"headers"|"none" }
```

- Lee `GEOIP_CITY_DB` con `mmdb-lib` (MMDB de DB-IP Lite o GeoLite2).
- Fuente por defecto: **DB-IP Lite City** (`GEOIP_CITY_SOURCE=dbip-lite`),
  gratuita, sin cuenta, actualización mensual, licencia CC BY 4.0.
- Alternativa: **MaxMind GeoLite2 City** (`GEOIP_CITY_SOURCE=geolite2`) con
  cuenta gratuita y `MAXMIND_LICENSE_KEY`; se usa si la cobertura/precisión de
  DB-IP en Atacama no alcanza.
- No hace llamadas externas por request.
- Si la DB no existe o la IP no se resuelve, cae a `getCountryFromRequest`
  (headers Vercel/Cloudflare) y deja región/ciudad en `null`.
- Normaliza nombres: `country.iso_code`, `subdivisions[0].names.es|en`,
  `city.names.es|en`; acepta ambos formatos MMDB.
- Cachea el lector en memoria del proceso.
- No registra la IP en logs del módulo.
- El archivo `.mmdb` vive en `data/geoip/` (ignorado por git) y se monta en el
  contenedor `api`; no se copia a la imagen.
- Script `scripts/update-geoip-city.mjs` (a crear):
  - DB-IP Lite: descarga
    `https://download.db-ip.com/free/dbip-city-lite-YYYY-MM.mmdb.gz` del mes
    actual, valida gzip/MMDB y registra SHA-256.
  - MaxMind: descarga con `MAXMIND_LICENSE_KEY`, valida checksum y registra
    versión/fecha.
  - No versiona la base; conserva solo la última y una copia anterior para
    rollback.
- **Atribución:** la vista Métricas incluye el enlace
  `<a href="https://db-ip.com">IP Geolocation by DB-IP</a>` si se usa DB-IP
  Lite. Si se usa MaxMind, se agrega la atribución correspondiente.

### 4.4 Variables

`.env.example`:

```env
ANALYTICS_ENABLED=0          # 0 hasta aprobar privacidad; 1 activa captura
ANALYTICS_SALT=              # 32+ caracteres, independiente de LOG_IP_SALT
ANALYTICS_RETENTION_DAYS=90
GEOIP_CITY_SOURCE=dbip-lite  # dbip-lite | geolite2 | none
GEOIP_CITY_DB=/app/data/geoip/city.mmdb
# Solo si GEOIP_CITY_SOURCE=geolite2 y para scripts/update-geoip-city.mjs
MAXMIND_LICENSE_KEY=
```

DB-IP Lite no requiere licencia ni cuenta; solo atribución en la vista.
MaxMind es opcional y requiere una cuenta gratuita.

Si falta `ANALYTICS_SALT`, la captura se desactiva (fail-closed) y se registra
un warning; no se usan hashes con sal vacía.

## 5. Criterios de aceptación

| # | Dado | Cuando | Entonces | Verificación |
|---|---|---|---|---|
| CA-1 | Base nueva o existente | Se aplica la migración dos veces | Schema, tablas, índices y grants quedan igual | test SQL/integración |
| CA-2 | IP chilena | Se resuelve con DB-IP Lite o GeoLite2 | Devuelve país/región/ciudad o null si no hay match; nunca IP | test unitario |
| CA-3 | Sin DB GeoIP | Se resuelve | Cae a headers de país y deja región/ciudad null | test unitario |
| CA-4 | `ANALYTICS_ENABLED=0` | Se importa el módulo/captura | No se inserta nada y no hay error | test |
| CA-5 | Falta `ANALYTICS_SALT` | Se intenta capturar | Se desactiva la captura; warning; sin excepción al visor | test |
| CA-6 | Evento de 91 días | Se ejecuta la purga | Se borra y el dry-run solo cuenta | test |
| CA-7 | Usuario `editor` | Intenta leer eventos crudos | No hay endpoint de eventos crudos aún; el futuro `/api/admin/analytics` será owner | test RBAC futuro |

## 6. Plan de implementación

| Paso | Contenido | Horas |
|---|---|---:|
| 51-A.1 | Migración 083, grants, índices y purga | 2 |
| 51-A.2 | GeoIP local, fallback headers, cache y tests | 2 |
| 51-A.3 | Variables, flag, docs, `.gitignore` y verificación en VPS | 2 |

Un commit por paso, con el ID `51-A` en el mensaje.

## 7. Tests requeridos

- `db/migrations/083_analytics.sql` aplicada dos veces en PostgreSQL de prueba
  (si hay `TEST_DATABASE_URL`; si no, test estático de idempotencia).
- `server/analytics/__tests__/geo.test.js`: IP con ciudad, IP sin match, DB
  ausente, header de país, país desconocido, sin IP.
- `server/analytics/__tests__/hashes.test.js`: hash diario determinista dentro
  del día, distinto al día siguiente, no contiene la IP.
- `server/analytics/__tests__/retention.test.js`: purga y dry-run con DB falsa.
- `scripts/__tests__/analytics-env.test.js`: flag, salt obligatoria y variables
  documentadas en `.env.example`.

## 8. Seguridad y procedencia

- No se guarda IP ni user-agent en claro; solo hashes y agregados.
- No se usan cookies ni localStorage persistente para identificar visitantes.
- GeoIP es local; no se consulta un servicio externo por visitante.
- La base GeoLite2 se actualiza con licencia/atribución; no se versiona.
- El schema no se expone por PostgREST.
- No se registran preguntas ni historial del chat.

## 9. Preguntas abiertas

| # | Pregunta | Default | ¿Bloquea? |
|---|---|---|---|
| A1 | ¿DB-IP Lite o MaxMind? | DB-IP Lite por defecto; MaxMind si la cobertura no alcanza | no |
| A2 | ¿Librería GeoIP? | `mmdb-lib` (sin dependencias pesadas) | no |
| A3 | ¿Frecuencia de actualización de la DB? | Mensual, script manual | no |
| A4 | ¿Retención? | 90 días crudos | no |
| A5 | ¿Se guarda `tool_names`? | Sí, nombres de tools, sin argumentos | no |

## 10. Riesgos, reversión y documentación

- **Riesgo:** DB GeoIP grande/desactualizada (DB-IP Lite ~120 MB). Mitigación:
  archivo en `data/`, no en git; actualización mensual, checksum y fallback.
- **Riesgo:** ciudad de DB-IP Lite con menor precisión que MaxMind. Mitigación:
  métrica de cobertura; si no alcanza, cambiar a GeoLite2.
- **Riesgo:** privacidad. Mitigación: solo agregados, sin IP/texto; no activar
  hasta 51-E.
- **Reversión:** `ANALYTICS_ENABLED=0`; la migración es aditiva y se conserva.
- **Docs:** ADR 029, `RETENTION.md`, `ARCHITECTURE.md`, `DEV_GUIDE.md`,
  `.env.example`, `README.md` y atribución de DB-IP/MaxMind.

## 11. Puntos de integración

- **51-B:** usará `analytics.page_views` y `analytics.chat_events`.
- **51-C:** agregará `/api/admin/analytics` owner-only.
- **51-D:** consumirá los agregados en la vista Métricas.
- **31:** reutiliza `getClientIp`/`getCountryFromRequest`.
- **26:** monta la DB GeoIP en el contenedor `api`.

## 12. Cierre

- Fecha: 2026-12-07 (local).
- Horas reales: ~2 h.
- Desvíos: la migración quedó en `083` (la `082` estaba ocupada por
  `list_documents`). DB-IP Lite se confirmó como fuente por defecto.
- Lecciones: el lector MMDB se cachea en memoria y la ausencia de base no debe
  romper la captura; el fallback a headers ya existía en el request context.
