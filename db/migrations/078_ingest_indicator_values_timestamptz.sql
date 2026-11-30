-- 078_ingest_indicator_values_timestamptz.sql
--
-- Alinea la tabla con el esquema real del VPS: `period_start` y `period_end`
-- son timestamptz (una observación por hora para Agromet), mientras que la
-- migración 027 las declaraba date. En bases creadas desde cero, convierte
-- las columnas a timestamptz (medianoche UTC para los valores existentes) y
-- recrea `ingest_upsert_value` con la firma timestamptz.
--
-- Es idempotente: en el VPS las columnas ya son timestamptz y solo se
-- reemplaza la función.

DO $$
DECLARE
  v_period_type text;
BEGIN
  SELECT data_type
    INTO v_period_type
    FROM information_schema.columns
   WHERE table_schema = 'ingest'
     AND table_name = 'indicator_values'
     AND column_name = 'period_start';

  IF v_period_type = 'date' THEN
    ALTER TABLE ingest.indicator_values
      ALTER COLUMN period_start TYPE timestamp with time zone
        USING period_start AT TIME ZONE 'UTC',
      ALTER COLUMN period_end TYPE timestamp with time zone
        USING period_end AT TIME ZONE 'UTC';
  END IF;
END
$$;

DROP FUNCTION IF EXISTS public.ingest_upsert_value(
  text, text, text, text, text, date, date, numeric, text, text, jsonb
);
DROP FUNCTION IF EXISTS public.ingest_upsert_value(
  text, text, text, text, text,
  timestamp with time zone, timestamp with time zone,
  numeric, text, text, jsonb
);

CREATE FUNCTION public.ingest_upsert_value(
  p_indicator_id text,
  p_source_id text,
  p_entity_id text,
  p_entity_type text,
  p_entity_name text,
  p_period_start timestamp with time zone,
  p_period_end timestamp with time zone,
  p_value numeric,
  p_unit text,
  p_scenario text DEFAULT NULL,
  p_metadata jsonb DEFAULT NULL
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, ingest, extensions
AS $body$
BEGIN
  INSERT INTO ingest.indicator_values (
    indicator_id, source_id, entity_id, entity_type, entity_name,
    period_start, period_end, value, unit, scenario, metadata, fetched_at
  ) VALUES (
    p_indicator_id, p_source_id, p_entity_id, p_entity_type, p_entity_name,
    p_period_start, p_period_end, p_value, p_unit, p_scenario, p_metadata, now()
  )
  ON CONFLICT (indicator_id, source_id, entity_id, period_start, period_end, scenario)
  DO UPDATE SET
    value = EXCLUDED.value,
    unit = EXCLUDED.unit,
    entity_type = EXCLUDED.entity_type,
    entity_name = EXCLUDED.entity_name,
    metadata = EXCLUDED.metadata,
    fetched_at = now();
END;
$body$;

REVOKE ALL ON FUNCTION public.ingest_upsert_value(
  text, text, text, text, text,
  timestamp with time zone, timestamp with time zone,
  numeric, text, text, jsonb
) FROM PUBLIC;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON FUNCTION public.ingest_upsert_value(
      text, text, text, text, text,
      timestamp with time zone, timestamp with time zone,
      numeric, text, text, jsonb
    ) FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON FUNCTION public.ingest_upsert_value(
      text, text, text, text, text,
      timestamp with time zone, timestamp with time zone,
      numeric, text, text, jsonb
    ) FROM authenticated;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'woll_api') THEN
    GRANT EXECUTE ON FUNCTION public.ingest_upsert_value(
      text, text, text, text, text,
      timestamp with time zone, timestamp with time zone,
      numeric, text, text, jsonb
    ) TO woll_api;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'woll_ingest') THEN
    GRANT EXECUTE ON FUNCTION public.ingest_upsert_value(
      text, text, text, text, text,
      timestamp with time zone, timestamp with time zone,
      numeric, text, text, jsonb
    ) TO woll_ingest;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
    GRANT EXECUTE ON FUNCTION public.ingest_upsert_value(
      text, text, text, text, text,
      timestamp with time zone, timestamp with time zone,
      numeric, text, text, jsonb
    ) TO service_role;
  END IF;
END
$$;
