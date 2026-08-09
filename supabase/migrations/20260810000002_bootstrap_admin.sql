-- =====================================================================
-- MINDSPACE DATABASE MIGRATION — SECURE INITIAL ADMIN BOOTSTRAP
-- Migration Version: 20260810000002
-- Security Hardened: Phase B.3
-- =====================================================================

-- Bootstraps the initial developer account ('admin') to the 'admin' role.
-- Does NOT alter the default role ('user') for future signups in handle_new_user().
-- Authorization continues to be strictly enforced server-side via public.is_admin().

UPDATE public.profiles
SET role = 'admin',
    updated_at = now()
WHERE username = 'admin'
  AND role = 'user';
