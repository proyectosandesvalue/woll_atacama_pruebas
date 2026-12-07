# Spec 51-E — Privacidad, retención, documentación y VPS

| Campo | Valor |
|---|---|
| **Sprint (ROADMAP)** | 51-E |
| **Estado de la spec** | CERRADA |
| **Tamaño** | Corto (4 h) |
| **Dependencias** | 51-D, 26 (VPS), 32 (privacidad) |
| **Última revisión** | 2026-12-07 |

> **Qué es esta spec.** Cierra la épica desde el lado operativo: política de
> privacidad, retención, ADR, guía de activación, variables de entorno y
> despliegue en el VPS con una base GeoIP local.

---

## 1. Objetivo

Dejar la analítica lista para producción sin datos personales innecesarios:
documento público actualizado, retención ejecutable, atribución de la base
GeoIP, feature flag y checklist de activación en el VPS.

## 2. Alcance

**Dentro**

- `privacidad.html`: medición agregada, hashes diarios, sin cookies ni texto de
  preguntas, retención de 90 días y atribución DB-IP.
- `docs/RETENTION.md`: tabla, RPC, comando y variables de analítica.
- ADR 029 con contexto, alternativas, decisión y consecuencias.
- `docs/ARCHITECTURE.md`, `docs/DEV_GUIDE.md`, `README.md`, `CHANGELOG.md`,
  `ROADMAP.md` y specs.
- `.env.example`, `docker-compose.yml` (variables y volumen `data/geoip`).
- `scripts/update-geoip-city.mjs` para DB-IP Lite y MaxMind.
- Checklist de VPS: migración, base GeoIP, sal, flag y smoke.

**Fuera**

- Revisión legal externa (32-D).
- Servicio externo de analítica.
- Materialización de agregados.

## 3. Checklist de activación en el VPS

1. `git push vps main` y `deploy/vps/release.sh --with-chat`.
2. Verificar que la migración `083` quedó aplicada:
   `npm run migrate:status`.
3. Descargar la base GeoIP:
   `node scripts/update-geoip-city.mjs` → `data/geoip/city.mmdb`.
4. Agregar a `/srv/woll/.env`:
   `ANALYTICS_ENABLED=1`, `ANALYTICS_SALT=<openssl rand -hex 32>`,
   `ANALYTICS_RETENTION_DAYS=90`, `GEOIP_CITY_SOURCE=dbip-lite`,
   `GEOIP_CITY_DB=/app/data/geoip/city.mmdb`.
5. Recrear `api` y confirmar el montaje `data/geoip:ro`.
6. Smoke:
   - `POST /api/analytics/pageview` → 204.
   - `GET /api/admin/analytics` sin sesión → 401.
   - `/admin.html` → **Métricas** visible para owner.
   - Una consulta de chat genera una fila en `analytics.chat_events`.
7. Ejecutar `npm run retention:run -- --dry-run` y revisar los conteos.

## 4. Criterios de aceptación

| # | Dado | Cuando | Entonces | Verificación |
|---|---|---|---|---|
| CA-1 | Política publicada | Se lee `privacidad.html` | Describe medición agregada, sin cookies ni texto, y retención | revisión |
| CA-2 | Evento de 91 días | Purga | Se elimina; el dry-run solo cuenta | test/SQL |
| CA-3 | Owner | Abre Métricas | Ve la atribución DB-IP | test UI |
| CA-4 | VPS sin base GeoIP | Captura | País por headers, ciudad nula, sin errores | smoke |
| CA-5 | Falta `ANALYTICS_SALT` | Captura | No inserta y no rompe el visor | test |
| CA-6 | `ANALYTICS_ENABLED=0` | Captura | No inserta y no rompe el chat | test |

## 5. Implementación

- `privacidad.html` (versión 1.1)
- `docs/RETENTION.md`, `scripts/retention.mjs`
- `docs/DECISIONS/029-analitica-first-party-privacidad.md`
- `.env.example`, `docker-compose.yml`
- `scripts/update-geoip-city.mjs`
- Specs 51 y este cierre

## 6. Cierre

- Fecha: 2026-12-07 (local y VPS).
- Horas reales: ~4 h.
- Desvíos: DB-IP Lite se eligió por ser gratuita y sin cuenta; MaxMind queda
  como alternativa si la cobertura de ciudad no alcanza. El smoke del chat
  necesitó 120 s por la latencia eventual del proveedor LLM.
- Lecciones: la captura debe quedar apagada por defecto y activarse solo con
  sal, base GeoIP y flag; así una instalación nueva no envía datos sin querer.
  El `ON CONFLICT` debía ser sin objetivo por el índice único parcial; se
  corrigió antes de cerrar.
