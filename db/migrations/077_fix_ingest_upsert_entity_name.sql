-- 077_fix_ingest_upsert_entity_name.sql
--
-- El RPC ingest_upsert_value del VPS quedó con parámetros timestamptz y un
-- ON CONFLICT que no actualizaba entity_name/entity_type. La tabla también
-- usa timestamptz, mientras que la migración 027 la declaraba date. Esta
-- migración normaliza el RPC al tipo real de period_start y actualiza el
-- nombre de la entidad en cada upsert.
--
-- Es idempotente: detecta el tipo de period_start, elimina las dos firmas
-- posibles para no dejar sobrecargas ambiguas y crea la que corresponde.
-- También corrige los permisos para woll_api, woll_ingest y service_role.

DO $$
DECLARE
  v_period_type text;
  v_signature text;
BEGIN
  SELECT data_type
    INTO v_period_type
    FROM information_schema.columns
   WHERE table_schema = 'ingest'
     AND table_name = 'indicator_values'
     AND column_name = 'period_start';

  IF v_period_type IS NULL THEN
    RAISE EXCEPTION 'No existe ingest.indicator_values.period_start';
  END IF;

  -- Elimina ambas firmas para evitar ambigüedad al llamar por RPC.
  DROP FUNCTION IF EXISTS public.ingest_upsert_value(
    text, text, text, text, text, date, date, numeric, text, text, jsonb
  );
  DROP FUNCTION IF EXISTS public.ingest_upsert_value(
    text, text, text, text, text,
    timestamp with time zone, timestamp with time zone,
    numeric, text, text, jsonb
  );

  IF v_period_type = 'timestamp with time zone' THEN
    v_signature :=
      'public.ingest_upsert_value(text,text,text,text,text,timestamp with time zone,timestamp with time zone,numeric,text,text,jsonb)';

    EXECUTE $fn$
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
    $fn$;
  ELSE
    v_signature :=
      'public.ingest_upsert_value(text,text,text,text,text,date,date,numeric,text,text,jsonb)';

    EXECUTE $fn$
      CREATE FUNCTION public.ingest_upsert_value(
        p_indicator_id text,
        p_source_id text,
        p_entity_id text,
        p_entity_type text,
        p_entity_name text,
        p_period_start date,
        p_period_end date,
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
    $fn$;
  END IF;

  EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC', v_signature);
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM anon', v_signature);
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM authenticated', v_signature);
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'woll_api') THEN
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO woll_api', v_signature);
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'woll_ingest') THEN
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO woll_ingest', v_signature);
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', v_signature);
  END IF;
END
$$;
