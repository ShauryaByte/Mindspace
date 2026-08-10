-- =====================================================================
-- MINDSPACE DATABASE MIGRATION — RESTORE TABLE PRIVILEGES
-- Migration Version: 20260810000004
-- Security Hardened: Phase D.1.1
-- =====================================================================
--
-- This migration restores required PostgreSQL table privileges so existing
-- RLS policies can evaluate. It does not alter RLS authorization.
--
-- Live production failure observed:
--   GET /rest/v1/profiles  ->  PostgreSQL 42501 "permission denied for table profiles"
--
-- That is a TABLE-PRIVILEGE failure, not an RLS failure: the query is
-- rejected before RLS policies can run. The existing RLS policies (created
-- by migrations 20260810000000..20260810000003) remain the ONLY row-level
-- authorization boundary. Grants below only decide WHICH operation types a
-- role may attempt; RLS decides which rows it may actually reach.
--
-- Design rules applied:
--   * Additive only. No DROP / DELETE / TRUNCATE / ALTER TABLE.
--   * Least privilege per role per table, based on the operations the
--     application and existing policy definitions actually require.
--   * anon: SELECT only on tables whose policies intentionally expose
--     public content (announcements, badges). Private tables get NOTHING.
--   * authenticated: SELECT/UPDATE/INSERT/DELETE only where existing
--     policies cover the operation (own-row policies or is_admin() gates).
--   * admin_audit_log: SELECT only. Writes happen exclusively through the
--     SECURITY DEFINER log_admin_action() function (search_path=''),
--     so no INSERT/UPDATE/DELETE table grant is required or granted,
--     preserving immutability.
--   * service_role: SELECT on profiles only — the single server-only
--     privileged path used by src/services/auth/serverLogin.ts (server-side
--     username -> id lookup). The service key stays server-only.
--   * GRANT is idempotent; safe to apply on a database that already has
--     some or all of these privileges.

-- ---------------------------------------------------------------------
-- 1. PROFILES  (private; 1:1 with auth.users)
--    Policies: select own-or-admin; update own (role/status locked via
--              WITH CHECK); "Admins manage profiles" for all ops.
--    App usage: identity resolution (SSR + client), profile editor (own
--              update), serverLogin (service_role SELECT), admin service
--              (SELECT all / UPDATE status via is_admin()).
--    anon: NO grants — anonymous identity data is exposed ONLY through the
--          public_profiles view (already granted in migration 00).
-- ---------------------------------------------------------------------
grant select on public.profiles to authenticated;
grant update on public.profiles to authenticated;

-- Server-only username -> id resolution for the login flow
grant select on public.profiles to service_role;

-- ---------------------------------------------------------------------
-- 2. USER SETTINGS  (private per-user)
--    Policies: select/insert/update own only.
--    App usage: settings page theme sync (select + upsert).
-- ---------------------------------------------------------------------
grant select, insert, update on public.user_settings to authenticated;

-- ---------------------------------------------------------------------
-- 3. HISTORY SESSIONS  (private per-user cloud history)
--    Policy: "Users manage own history sessions" (all ops, own rows only).
--    App usage: cloudHistoryService select/insert/delete (+ policy-backed
--              update for own rows).
-- ---------------------------------------------------------------------
grant select, insert, update, delete on public.history_sessions to authenticated;

-- ---------------------------------------------------------------------
-- 4. ANNOUNCEMENTS  (public read, admin write)
--    Policies: anyone can view ACTIVE announcements; admins manage all.
--    App usage: admin service list/create/update/delete; guest+authenticated
--              reads of active rows.
-- ---------------------------------------------------------------------
grant select on public.announcements to anon, authenticated;
grant insert, update, delete on public.announcements to authenticated;

-- ---------------------------------------------------------------------
-- 5. ANNOUNCEMENT DISMISSALS  (private per-user)
--    Policy: "Users manage own announcement dismissals" (all ops, own rows
--              only, by user_id).
-- ---------------------------------------------------------------------
grant select, insert, update, delete on public.announcement_dismissals to authenticated;

-- ---------------------------------------------------------------------
-- 6. BADGES  (public read, admin write)
--    Policies: anyone can view ACTIVE badges; admins manage all.
-- ---------------------------------------------------------------------
grant select on public.badges to anon, authenticated;
grant insert, update, delete on public.badges to authenticated;

-- ---------------------------------------------------------------------
-- 7. USER BADGES  (private per-user read, admin manage)
--    Policies: select own-or-admin; "Admins manage user badges" (all ops).
--    App usage: own badges read; admin award (insert) / remove (delete).
-- ---------------------------------------------------------------------
grant select, insert, update, delete on public.user_badges to authenticated;

-- ---------------------------------------------------------------------
-- 8. BADGE REQUESTS  (private per-user read/create, admin review)
--    Policies: select own-or-admin; insert own (pending, non-admin badge);
--              admin update/delete. RLS prevents anon access entirely.
-- ---------------------------------------------------------------------
grant select, insert, update, delete on public.badge_requests to authenticated;

-- ---------------------------------------------------------------------
-- 9. ADMIN AUDIT LOG  (immutable — read-only for admins)
--    Policy: "Admins view audit log" (select only).
--    Writes are performed EXCLUSIVELY by the SECURITY DEFINER
--    log_admin_action() function; no table-level INSERT/UPDATE/DELETE
--    grant is given to any role, preserving immutability.
-- ---------------------------------------------------------------------
grant select on public.admin_audit_log to authenticated;

-- ---------------------------------------------------------------------
-- The public_profiles privacy view already has its grants from migration
-- 20260810000000 (grant select ... to anon, authenticated) and is the ONLY
-- anonymous window into identity data. No change required here.
-- ---------------------------------------------------------------------