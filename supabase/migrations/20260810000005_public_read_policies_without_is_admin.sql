-- =====================================================================
-- MINDSPACE DATABASE MIGRATION — PUBLIC READ POLICIES WITHOUT is_admin()
-- Migration Version: 20260810000005
-- Security Hardened: Phase D.1.2 (live-verification remediation)
-- =====================================================================
--
-- LIVE ANOMALY OBSERVED AFTER DEPLOYING 20260810000004:
--   GET /rest/v1/announcements  -> HTTP 401
--   GET /rest/v1/badges         -> HTTP 401
--   body: {"code":"42501","message":"permission denied for function is_admin"}
--
-- ROOT CAUSE:
--   20260810000001 hardened public.is_admin() and ran
--       revoke execute on function public.is_admin() from public, anon;
--   by design, anon must never execute the SECURITY DEFINER helper.
--   But 20260810000003's public-read policies call public.is_admin() in
--   their USING clause:
--       "Anyone can view active announcements"  (using (active-window OR is_admin()))
--       "Anyone can view active badges"         (using (is_active OR is_admin()))
--   PostgreSQL evaluates policy USING clauses under the requesting role,
--   so anon SELECTs failed with 42501 before the policy could return rows.
--   (The table grants themselves were correct: migration 20260810000004
--   grants verified live in information_schema.role_table_grants.)
--
-- FIX (authorization-equivalent for every role, zero new privileges):
--   Drop the redundant `OR public.is_admin()` branch from the two public
--   read policies. Admins keep full visibility through their dedicated
--   policies which already cover SELECT on ALL rows:
--       "Admins manage announcements" (for ALL, using/with check is_admin())
--       "Admins manage badges"        (for ALL, using/with check is_admin())
--   Row visibility result is IDENTICAL for anon, authenticated, and admin:
--     * anon  -> active/in-window announcements, active badges (unchanged)
--     * users -> same public rows (authenticated additionally keeps the
--                is_admin() EXECUTE granted in 20260810000001)
--     * admin -> every row, active or not (unchanged, via admin policies)
--   This preserves the 20260810000001 hardening (anon never executes
--   is_admin()) and leaves 20260810000004's privilege grants untouched.
--
-- Design rules applied:
--   * No DROP / DELETE / TRUNCATE / ALTER TABLE.
--   * No data changes. Policy drops are transactional with recreates.
--   * No new grants; no role changes; no SECURITY DEFINER changes.

drop policy if exists "Anyone can view active announcements" on public.announcements;
create policy "Anyone can view active announcements"
  on public.announcements
  for select
  using (
    (is_active = true
    and (starts_at is null or starts_at <= now())
    and (expires_at is null or expires_at > now()))
  );

drop policy if exists "Anyone can view active badges" on public.badges;
create policy "Anyone can view active badges"
  on public.badges
  for select
  using (is_active = true);