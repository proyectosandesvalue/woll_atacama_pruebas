-- 081_admin_user_sessions.sql
--
-- Versión de sesión por usuario (Sprint 26-M.5).
-- Se incrementa al cambiar contraseña, rol, correo o estado para invalidar
-- las sesiones activas en el siguiente request. Las sesiones antiguas sin
-- `ver` se tratan como versión 1.
--
-- Idempotente: ADD COLUMN IF NOT EXISTS.

ALTER TABLE admin.admin_users
  ADD COLUMN IF NOT EXISTS session_version integer NOT NULL DEFAULT 1;

COMMENT ON COLUMN admin.admin_users.session_version IS
  'Se incrementa al cambiar credenciales o permisos; invalida sesiones activas (Sprint 26-M.5)';
