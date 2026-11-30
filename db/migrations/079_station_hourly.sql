-- 079_station_hourly.sql
--
-- Detalle horario por estación. Una fila por fuente + estación + hora, con
-- todos los valores del momento en `payload` JSONB. El agregado diario sigue
-- en `ingest.indicator_values`; esta tabla es el detalle que antes se perdía.
--
-- Partición mensual por `observed_at`. Las particiones se crean on-demand con
-- `ingest_ensure_hourly_partition()` antes de cada upsert, así una observación
-- no se pierde si falta la partición del mes.
--
-- Sin purga automática: el detalle se conserva. Si más adelante se define una
-- retención, se puede aplicar por partición (DROP TABLE) sin tocar el diario.

CREATE TABLE IF NOT EXISTS ingest.station_hourly (
  source_id text NOT NULL REFERENCES ingest.sources(id),
  entity_id text NOT NULL,
  entity_type text NOT NULL DEFAULT 'estacion'
    CHECK (entity_type IN ('comuna', 'provincia', 'region', 'estacion', 'grid', 'punto', 'otro')),
  entity_name text,
  observed_at timestamptz NOT NULL,
  payload jsonb NOT NULL,
  metadata jsonb,
  fetched_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (source_id, entity_id, observed_at)
) PARTITION BY RANGE (observed_at);

CREATE INDEX IF NOT EXISTS idx_station_hourly_entity_time
  ON ingest.station_hourly (entity_id, observed_at DESC);

CREATE INDEX IF NOT EXISTS idx_station_hourly_source_time
  ON ingest.station_hourly (source_id, observed_at DESC);

-- Crea la partición mensual que contiene p_observed_at. Es idempotente y
-- tolera una carrera entre dos ingestas concurrentes.
CREATE OR REPLACE FUNCTION public.ingest_ensure_hourly_partition(p_observed_at timestamptz)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, ingest, extensions
AS $$
DECLARE
  v_start timestamptz;
  v_end timestamptz;
  v_name text;
BEGIN
  IF p_observed_at IS NULL THEN
    RAISE EXCEPTION 'p_observed_at es obligatorio';
  END IF;

  v_start := date_trunc('month', p_observed_at AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';
  v_end := v_start + interval '1 month';
  v_name := 'station_hourly_' || to_char(v_start AT TIME ZONE 'UTC', 'YYYY_MM');

  IF NOT EXISTS (
    SELECT 1
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'ingest'
      AND c.relname = v_name
  ) THEN
    BEGIN
      EXECUTE format(
        'CREATE TABLE ingest.%I PARTITION OF ingest.station_hourly FOR VALUES FROM (%L) TO (%L)',
        v_name, v_start, v_end
      );
    EXCEPTION
      WHEN duplicate_table THEN NULL;
    END;
  END IF;
END;
$$;

-- Guarda una fila por estación/hora. Si la corrida vuelve a leer la misma
-- hora, actualiza el payload y fetched_at en vez de duplicar.
CREATE OR REPLACE FUNCTION public.ingest_upsert_station_hourly(
  p_source_id text,
  p_entity_id text,
  p_entity_type text,
  p_entity_name text,
  p_observed_at timestamptz,
  p_payload jsonb,
  p_metadata jsonb DEFAULT NULL
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, ingest, extensions
AS $$
BEGIN
  IF p_observed_at IS NULL THEN
    RAISE EXCEPTION 'p_observed_at es obligatorio';
  END IF;
  IF p_payload IS NULL OR jsonb_typeof(p_payload) <> 'object' THEN
    RAISE EXCEPTION 'p_payload debe ser un objeto JSON';
  END IF;

  PERFORM public.ingest_ensure_hourly_partition(p_observed_at);

  INSERT INTO ingest.station_hourly (
    source_id, entity_id, entity_type, entity_name,
    observed_at, payload, metadata, fetched_at
  ) VALUES (
    p_source_id, p_entity_id, COALESCE(p_entity_type, 'estacion'), p_entity_name,
    date_trunc('hour', p_observed_at), p_payload, p_metadata, now()
  )
  ON CONFLICT (source_id, entity_id, observed_at)
  DO UPDATE SET
    entity_type = EXCLUDED.entity_type,
    entity_name = EXCLUDED.entity_name,
    payload = EXCLUDED.payload,
    metadata = EXCLUDED.metadata,
    fetched_at = now();
END;
$$;

-- Particiones iniciales: mes actual y los dos siguientes.
SELECT public.ingest_ensure_hourly_partition(now());
SELECT public.ingest_ensure_hourly_partition(now() + interval '1 month');
SELECT public.ingest_ensure_hourly_partition(now() + interval '2 months');

-- Backfill: copia a station_hourly las filas que ya tienen hora distinta de
-- medianoche en indicator_values. No borra nada de indicator_values.
DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT DISTINCT date_trunc('month', period_start) AS month_start
    FROM ingest.indicator_values
    WHERE period_start::time <> '00:00:00'
  LOOP
    PERFORM public.ingest_ensure_hourly_partition(r.month_start);
  END LOOP;
END
$$;

INSERT INTO ingest.station_hourly (
  source_id, entity_id, entity_type, entity_name,
  observed_at, payload, metadata, fetched_at
)
SELECT
  source_id,
  entity_id,
  max(entity_type) AS entity_type,
  max(entity_name) AS entity_name,
  date_trunc('hour', period_start) AS observed_at,
  jsonb_object_agg(indicator_id, value) AS payload,
  jsonb_build_object('backfilled_from', 'ingest.indicator_values') AS metadata,
  now() AS fetched_at
FROM ingest.indicator_values
WHERE period_start::time <> '00:00:00'
GROUP BY source_id, entity_id, date_trunc('hour', period_start)
ON CONFLICT (source_id, entity_id, observed_at) DO NOTHING;

-- Permisos: mismas reglas que ingest_upsert_value.
REVOKE ALL ON FUNCTION public.ingest_ensure_hourly_partition(timestamptz) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.ingest_upsert_station_hourly(
  text, text, text, text, timestamptz, jsonb, jsonb
) FROM PUBLIC;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON FUNCTION public.ingest_ensure_hourly_partition(timestamptz) FROM anon;
    REVOKE ALL ON FUNCTION public.ingest_upsert_station_hourly(
      text, text, text, text, timestamptz, jsonb, jsonb
    ) FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON FUNCTION public.ingest_ensure_hourly_partition(timestamptz) FROM authenticated;
    REVOKE ALL ON FUNCTION public.ingest_upsert_station_hourly(
      text, text, text, text, timestamptz, jsonb, jsonb
    ) FROM authenticated;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'woll_api') THEN
    GRANT EXECUTE ON FUNCTION public.ingest_ensure_hourly_partition(timestamptz) TO woll_api;
    GRANT EXECUTE ON FUNCTION public.ingest_upsert_station_hourly(
      text, text, text, text, timestamptz, jsonb, jsonb
    ) TO woll_api;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'woll_ingest') THEN
    GRANT EXECUTE ON FUNCTION public.ingest_ensure_hourly_partition(timestamptz) TO woll_ingest;
    GRANT EXECUTE ON FUNCTION public.ingest_upsert_station_hourly(
      text, text, text, text, timestamptz, jsonb, jsonb
    ) TO woll_ingest;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
    GRANT EXECUTE ON FUNCTION public.ingest_ensure_hourly_partition(timestamptz) TO service_role;
    GRANT EXECUTE ON FUNCTION public.ingest_upsert_station_hourly(
      text, text, text, text, timestamptz, jsonb, jsonb
    ) TO service_role;
  END IF;
END
$$;
