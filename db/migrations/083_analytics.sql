-- 083_analytics.sql
--
-- Analítica de uso first-party (Sprint 51).
-- No guarda IP en claro, cookies, preguntas ni historial. Solo eventos
-- agregables y hashes diarios de visitante/sesión.
--
-- Idempotente: CREATE SCHEMA/TABLE/INDEX IF NOT EXISTS y CREATE OR REPLACE
-- para la función de purga.

CREATE SCHEMA IF NOT EXISTS analytics;

CREATE TABLE IF NOT EXISTS analytics.page_views (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  page text NOT NULL,
  referrer_host text,
  device text,
  country text,
  region text,
  city text,
  visitor_hash text NOT NULL,
  session_hash text,
  request_id text
);

CREATE TABLE IF NOT EXISTS analytics.chat_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  request_id text,
  response_id uuid,
  route text,
  tier integer,
  domain text,
  intent text,
  pipeline text,
  tools_count integer,
  tool_names text[],
  latency_ms integer,
  status integer,
  abstained boolean NOT NULL DEFAULT false,
  country text,
  region text,
  city text,
  visitor_hash text,
  session_hash text
);

CREATE INDEX IF NOT EXISTS idx_page_views_created
  ON analytics.page_views (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_page_views_page
  ON analytics.page_views (page);

CREATE INDEX IF NOT EXISTS idx_page_views_country
  ON analytics.page_views (country);

CREATE INDEX IF NOT EXISTS idx_page_views_visitor
  ON analytics.page_views (visitor_hash, created_at);

CREATE INDEX IF NOT EXISTS idx_chat_events_created
  ON analytics.chat_events (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_chat_events_domain
  ON analytics.chat_events (domain);

CREATE INDEX IF NOT EXISTS idx_chat_events_intent
  ON analytics.chat_events (intent);

CREATE INDEX IF NOT EXISTS idx_chat_events_route
  ON analytics.chat_events (route);

CREATE UNIQUE INDEX IF NOT EXISTS idx_chat_events_response
  ON analytics.chat_events (response_id)
  WHERE response_id IS NOT NULL;

COMMENT ON SCHEMA analytics IS
  'Eventos agregables de uso del visor y chat; sin IP, cookies ni preguntas (Sprint 51)';
COMMENT ON TABLE analytics.page_views IS
  'Pageviews públicos; visitor_hash diario, sin IP ni cookies';
COMMENT ON TABLE analytics.chat_events IS
  'Consultas de chat con ruta/temas/tools/latencia; sin texto de la pregunta';

REVOKE ALL ON SCHEMA analytics FROM PUBLIC, anon, authenticated;
REVOKE ALL ON ALL TABLES IN SCHEMA analytics FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA analytics TO woll_api;
GRANT SELECT, INSERT, DELETE ON ALL TABLES IN SCHEMA analytics TO woll_api;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA analytics TO woll_api;

-- Purga de eventos crudos. Los agregados se calculan al consultar; si más
-- adelante se materializan, tendrán su propia retención.
CREATE OR REPLACE FUNCTION public.analytics_purge_retention(
  p_days integer DEFAULT 90,
  p_dry_run boolean DEFAULT false
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, analytics, extensions
AS $$
DECLARE
  v_pages integer := 0;
  v_chats integer := 0;
  v_cutoff timestamptz;
BEGIN
  IF p_days IS NULL OR p_days < 1 OR p_days > 3650 THEN
    RAISE EXCEPTION 'p_days debe estar entre 1 y 3650';
  END IF;

  v_cutoff := now() - make_interval(days => p_days);

  IF p_dry_run THEN
    SELECT count(*) INTO v_pages
      FROM analytics.page_views WHERE created_at < v_cutoff;
    SELECT count(*) INTO v_chats
      FROM analytics.chat_events WHERE created_at < v_cutoff;
  ELSE
    WITH deleted AS (
      DELETE FROM analytics.page_views
       WHERE created_at < v_cutoff
      RETURNING 1
    )
    SELECT count(*) INTO v_pages FROM deleted;

    WITH deleted AS (
      DELETE FROM analytics.chat_events
       WHERE created_at < v_cutoff
      RETURNING 1
    )
    SELECT count(*) INTO v_chats FROM deleted;
  END IF;

  RETURN jsonb_build_object(
    'page_views', v_pages,
    'chat_events', v_chats,
    'days', p_days,
    'dry_run', COALESCE(p_dry_run, false),
    'cutoff', v_cutoff
  );
END;
$$;

REVOKE ALL ON FUNCTION public.analytics_purge_retention(integer, boolean)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.analytics_purge_retention(integer, boolean)
  TO woll_api;
