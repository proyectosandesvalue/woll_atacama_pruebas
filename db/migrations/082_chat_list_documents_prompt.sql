-- 082_chat_list_documents_prompt.sql
--
-- Agrega la regla del catálogo documental (`list_documents`) al prompt
-- `chat.documents`. Es idempotente: si el prompt activo ya menciona la tool,
-- no crea una versión nueva.
--
-- Sprint 18-D/43-A: el usuario debe poder preguntar qué documentos tiene
-- cargados el chat sin que el modelo invente colecciones.

DO $$
DECLARE
  v integer;
  c text;
BEGIN
  SELECT version, content
    INTO v, c
    FROM admin.prompt_templates
   WHERE id = 'chat.documents'
     AND activo = true
   ORDER BY version DESC
   LIMIT 1;

  IF c IS NOT NULL AND c NOT LIKE '%list_documents%' THEN
    INSERT INTO admin.prompt_templates
      (id, version, content, description, activo, updated_by)
    VALUES (
      'chat.documents',
      v + 1,
      c || E'\n- Si el usuario pregunta qué información, documentos, normas o estudios tienes cargados, o qué puede consultar, usa list_documents antes de responder. Resume por categorías o tags y menciona solo los documentos que devuelva la tool; no inventes documentos ni afirmes tener colecciones que no aparecen.\n- Distingue entre las capas y datos del visor (tools de datos) y los documentos del corpus (list_documents/search_documents). Si el usuario pregunta por "información", aclara qué parte es datos geoespaciales y qué parte es documental.',
      'Agrega list_documents al bloque documental (catálogo)',
      true,
      'migration-082'
    );
  END IF;
END
$$;
