# Spec 26-J — Ingestas programadas en el VPS

| Campo | Valor |
|---|---|
| **Sprint (ROADMAP)** | 26-J |
| **Estado de la spec** | CERRADA (wrapper, timers systemd y mapping de los 4 cron) |
| **Tamaño** | Pequeño-mediano |
| **Duración estimada** | 3 h |
| **Dependencias** | 26-A (servidor Node), 26-D (Compose), 26-E (datos) |
| **Última revisión** | 2026-11-13 |

## 1. Objetivo y contexto

Hoy las ingestas corren en GitHub Actions y escriben en Supabase. En el VPS la
base es PostgreSQL propio y no se depende de GitHub/Vercel. Este tramo reemplaza
los 4 workflows por **timers systemd** que ejecutan el contenedor `ingest` con
`flock`, logs en journald y escrituras idempotentes (`ingest_upsert_value`).

## 2. Alcance

**Dentro**
- `scripts/run-ingest-timer.sh` con locks por fuente y modo dry-run.
- `deploy/systemd/woll-ingest@.service` y 4 timers.
- Mapping de los workflows actuales a comandos.
- Instalación, logs, verificación y reversión.

**Fuera**
- Borrar los workflows de GitHub (se desactivan al cortar a VPS; quedan como
  referencia).
- Nuevos adapters o endpoints de ingesta.
- Alertas externas de fallo (se pueden agregar con `OnFailure`).
- Backups (26-G).

## 3. Mapping

| Fuente | Frecuencia | Comando | Timer |
|---|---|---|---|
| Agromet | cada hora, :15 | `run-ingest-timer.sh agromet` (`--agromet`) | `woll-ingest-agromet.timer` |
| MeteoChile tiempo real | cada hora, :05 | `realtime` (2 endpoints) | `woll-ingest-realtime.timer` |
| RedMeteo | cada hora, :25 | `redmeteo` (`redmeteo:last-data`) | `woll-ingest-redmeteo.timer` |
| MeteoChile diaria | 03:00 UTC | `daily` (`meteochile:getEmaResumenDiario`) | `woll-ingest-daily.timer` |

`realtime` ejecuta:

```bash
node scripts/ingest-run.mjs --endpoint meteochile:getEmaResumenDiario
node scripts/ingest-run.mjs --endpoint meteochile:getDatosRecientesRedEma
```

### 3.1 Estados, resumen y avisos

`scripts/ingest-run.mjs` emite dos tipos de línea legibles por el wrapper:

```text
INGEST_SUMMARY source=agromet status=partial total=21 ok=18 stale=2 failed=1 loaded=157 duration_s=120
INGEST_ISSUE level=error station="Freirina Vallenar" ema=8 code=timeout message="Timeout de 20 s..."
INGEST_ISSUE level=warning station="La Copa" ema=582 code=stale message="Dato desactualizado..."
```

Códigos de salida:

| Código | Estado | Significado |
|---:|---|---|
| 0 | `success` | Todo cargó, sin errores ni advertencias. |
| 2 | `partial` | Cargó algo, pero hay estaciones con error o datos viejos. |
| 1 | `failed` | No se cargó nada o falló el proceso. |

`woll-ingest@.service` declara `SuccessExitStatus=2`: una corrida parcial no
marca la unidad como fallida, pero el detalle queda en `ingest.runs` y en el
correo. Los timers siguen ejecutándose.

Agromet usa `AGROMET_TIMEOUT_MS` (default 20000), `AGROMET_RETRIES` (default 2),
`AGROMET_RETRY_DELAY_MS` (default 1000) y `AGROMET_STALE_HOURS` (default 24).
Una lectura más antigua que el umbral se informa como advertencia (`stale`),
no como error: Agromet puede tener la estación caída en origen.

Si la corrida queda `partial` o `failed`, el wrapper envía un correo a
`OPS_ALERT_EMAIL` con resumen, errores, advertencias, contexto y las últimas
100 líneas del log. El aviso parcial se repite como máximo cada
`WOLL_INGEST_ALERT_COOLDOWN_HOURS` (default 24). Si cambia el conjunto de
errores/advertencias, o la corrida pasa de parcial a fallida, se avisa de
inmediato sin esperar el cooldown. También se envía un aviso de recuperación
cuando la fuente vuelve a `success`. El estado del cooldown vive en
`/srv/woll/var/ingest/<fuente>.state` (ignorado por git).

### 3.2 Detalle horario (`ingest.station_hourly`)

Además del agregado diario, la migración `079_station_hourly.sql` crea el
detalle por hora:

| Campo | Contenido |
|---|---|
| `source_id`, `entity_id` | fuente y estación |
| `observed_at` | hora truncada de la observación (UTC) |
| `payload` | objeto JSONB con los indicadores del momento |
| `metadata` | lectura exacta, `stale`, `age_hours`, endpoint |
| `fetched_at` | última actualización de esa hora |

- La tabla está particionada por mes (`observed_at`). La función
  `ingest_ensure_hourly_partition()` crea la partición del mes antes de cada
  upsert; no hay que mantenerlas a mano.
- `ingest_upsert_station_hourly()` hace upsert por
  `source_id + entity_id + observed_at`. Si la corrida vuelve a leer la misma
  hora, actualiza el payload y no duplica.
- Escriben en esta tabla el adaptador Agromet y los adapters JSON
  (Meteochile y RedMeteo) cuando el registro trae una fecha/hora.
- El agregado diario sigue en `ingest.indicator_values`; no se reemplaza ni se
  borra. `ingest.runs.metadata.hourly_loaded` cuenta las filas horarias de la
  corrida.
- La migración copia al detalle las filas históricas de
  `ingest.indicator_values` que tienen hora distinta de medianoche. Excluye
  DGA: sus lecturas son diarias con una hora arbitraria, no detalle horario.
  Es un backfill de solo lectura: no elimina nada del diario.
- No hay purga automática. Si se define una retención, se aplica por partición
  mensual (`DROP TABLE`), sin tocar el diario.
- Volumen estimado: 30-40 estaciones-fuente × 24 h × 30 días ≈ 22.000-29.000
  filas/mes, 15-35 MB/mes con índices.

## 4. Instalación

Prerrequisitos en el VPS:

- `.env` con `DATABASE_URL_DOCKER` (rol `woll_ingest`), claves de las fuentes y
  `GEO_PROVIDER` si aplica.
- Usuario `woll` con acceso a Docker/Compose y al checkout `/srv/woll`.
- Contenedor `postgres` healthy (el `ingest` depende de él).

```bash
sudo cp deploy/systemd/woll-ingest@.service /etc/systemd/system/
sudo cp deploy/systemd/woll-ingest-*.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now \
  woll-ingest-agromet.timer \
  woll-ingest-realtime.timer \
  woll-ingest-redmeteo.timer \
  woll-ingest-daily.timer
systemctl list-timers 'woll-ingest*'
```

Dry-run de un timer:

```bash
WOLL_INGEST_DRY_RUN=1 scripts/run-ingest-timer.sh daily
```

Logs:

```bash
journalctl -u 'woll-ingest@*' -f
journalctl -u woll-ingest@daily.service --since today
```

## 5. Idempotencia y duplicados

- Los adapters escriben con `ingest_upsert_value`; repetir una ingesta no
  duplica valores.
- El lock `/tmp/woll-ingest-<fuente>.lock` evita dos ejecuciones simultáneas de
  la misma fuente.
- Si el VPS estuvo apagado, `Persistent=true` ejecuta una vez al arrancar.
- Verificación: contar filas de `ingest.indicator_values` antes/después de una
  segunda ejecución; el conteo no debe crecer por duplicados (sí por períodos
  nuevos).

## 6. Criterios de aceptación

| # | Dado | Cuando | Entonces | Verificación |
|---|---|---|---|---|
| CA-1 | timers instalados | `systemctl list-timers` | los 4 aparecen con próxima ejecución | comando |
| CA-2 | una ingesta ya corriendo | se dispara otra | el lock la omite con exit 0 | log |
| CA-3 | una ingesta | termina | journald registra inicio/fin y código | `journalctl` |
| CA-4 | dos ejecuciones del mismo endpoint | se comparan conteos | no hay duplicados | SQL |
| CA-5 | VPS reiniciado | arranca systemd | `Persistent` recupera la corrida perdida | `journalctl` |
| CA-6 | fallo de red | corre la ingesta | exit != 0 y el timer reintenta en la próxima | `systemctl status` |
| CA-7 | dry-run | se ejecuta | imprime el comando sin llamar a la API/BD | script |
| CA-8 | una estación desactualizada en origen | corre la ingesta | `partial`, exit 2, aviso con advertencia | `ingest.runs` + correo |
| CA-9 | la misma corrida parcial | corre de nuevo dentro del cooldown | no repite el correo | estado local |
| CA-10 | la fuente se recupera | corre la ingesta | aviso de recuperación una vez | correo |
| CA-11 | una corrida con hora | termina | una fila en `station_hourly` por estación/hora | SQL |
| CA-12 | la misma estación/hora | corre de nuevo | actualiza `payload`, no duplica | SQL |

## 7. Seguridad

- El contenedor usa `DATABASE_URL_DOCKER` con el rol `woll_ingest`, no el
  superusuario.
- Las claves de fuentes viven en `.env` (600) y no en las unidades.
- `read_only: true` y `tmpfs: /tmp` del servicio `ingest`.
- Los logs no imprimen tokens; los adapters ya redactan.
- El usuario `woll` solo tiene acceso al grupo Docker/Compose.

## 8. Reversión

```bash
sudo systemctl disable --now woll-ingest-*.timer
```

Los workflows de GitHub siguen en el repo hasta el corte; se pueden reactivar
temporalmente si el VPS falla. Al cortar (26-I), se desactivan en GitHub.

## 9. Cierre

- Horas reales: 2.
- Pendiente: probar los 4 timers en el VPS real y definir alerta de fallo
  (`OnFailure` a un webhook/email).


## 7. Despliegue en el VPS (2026-11-24)

- Unidades instaladas con `User=deploy` (el VPS no tiene usuario `woll`) y
  `EnvironmentFile` implícito vía el `.env` de Compose.
- El servicio `ingest` recibe `METEOCHILE_USER` y `METEOCHILE_TOKEN` desde
  `.env`; sin esas variables los adapters responden 401.
- Timers activos: `woll-ingest-realtime` (:05), `woll-ingest-agromet` (:15),
  `woll-ingest-redmeteo` (:25) y `woll-ingest-daily` (03:00 UTC).
- Validación manual de las cuatro fuentes:
  - daily: `loaded=31 skipped=155 errors=0` (+31 filas en
    `ingest.indicator_values`).
  - realtime: 31 + 28 cargadas, 0 errores.
  - redmeteo: 28 cargadas, 0 errores.
  - agromet: carga por estación; dos EMAs con timeout/parseo fallido, sin
    abortar el resto (el timer termina OK).
- `flock` por fuente verificado: una segunda ejecución simultánea se omite.
