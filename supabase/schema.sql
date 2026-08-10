-- =====================================================================
-- MINDSPACE MASTER DATABASE SCHEMA — AUTH, PROFILES & RLS FOUNDATION
-- Security Hardened: Phase A.1
-- =====================================================================

-- 1. PROFILES TABLE (Linked 1:1 to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text,
  avatar_url text,
  bio text,
  role text not null default 'user' check (role in ('user', 'admin')),
  status text not null default 'active' check (status in ('active', 'suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Index for fast username lookups
create index if not exists idx_profiles_username on public.profiles(username);

-- 2. POSTGRESQL ADMIN AUTHORIZATION HELPER
-- SECURITY DEFINER function to check admin role safely without RLS recursion
create or replace function public.is_admin()
returns boolean
language plpgsql
security definer
stable
set search_path = ''
as $$
declare
  caller_id uuid;
begin
  caller_id := auth.uid();
  if caller_id is null then
    return false;
  end if;

  return exists (
    select 1
    from public.profiles
    where id = caller_id and role = 'admin'
  );
end;
$$;

-- Restrict execute permissions for public.is_admin()
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- 3. ROW LEVEL SECURITY (RLS) FOR PROFILES
alter table public.profiles enable row level security;

-- RLS Policy: Users can view their own full profile row; Admins can view any profile row
create policy "Users and admins can view profile records"
  on public.profiles
  for select
  using (auth.uid() = id or public.is_admin());

-- RLS Policy: Authenticated users can update ONLY their own allowed profile fields.
-- Strict Check: Users CANNOT change their own role or status.
create policy "Users can update own profile"
  on public.profiles
  for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id 
    and role = (select role from public.profiles where id = auth.uid())
    and status = (select status from public.profiles where id = auth.uid())
  );

-- RLS Policy: Administrators can perform full operations on any profile
create policy "Admins manage profiles"
  on public.profiles
  for all
  using (public.is_admin());

-- 4. PUBLIC PROFILES PRIVACY VIEW (Exposes only non-sensitive columns)
create or replace view public.public_profiles
with (security_invoker = false) as
select
  id,
  username,
  display_name,
  avatar_url,
  bio,
  created_at
from public.profiles;

-- Grant public read access to public_profiles view
grant select on public.public_profiles to anon, authenticated;

-- 5. COLLISION-RESISTANT AUTOMATIC PROFILE CREATION TRIGGER ON SIGNUP
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  raw_user_name text;
  base_username text;
  clean_username text;
  counter integer := 0;
begin
  raw_user_name := new.raw_user_meta_data->>'username';
  if raw_user_name is null or trim(raw_user_name) = '' then
    base_username := 'user_' || lower(substr(new.id::text, 1, 8));
  else
    -- Sanitize username: lowercase, alphanumeric and underscores only
    base_username := lower(regexp_replace(trim(raw_user_name), '[^a-zA-Z0-9_]', '', 'g'));
    if base_username = '' then
      base_username := 'user_' || lower(substr(new.id::text, 1, 8));
    end if;
  end if;

  clean_username := base_username;

  -- Ensure unique username without throwing duplicate handle errors
  while exists (select 1 from public.profiles where username = clean_username) loop
    counter := counter + 1;
    clean_username := base_username || '_' || counter;
  end loop;

  insert into public.profiles (
    id,
    username,
    display_name,
    avatar_url,
    role,
    status
  )
  values (
    new.id,
    clean_username,
    coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'full_name', 'Researcher'),
    new.raw_user_meta_data->>'avatar_url',
    'user',
    'active'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

-- Recreate trigger cleanly
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 6. USER SETTINGS TABLE (Server-side Account Preferences)
create table if not exists public.user_settings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  theme text not null default 'obsidian',
  profile_visibility text not null default 'public' check (profile_visibility in ('public', 'private')),
  anonymous_posting_pref boolean not null default false,
  notification_preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_settings enable row level security;

-- RLS Policy: Users can view and update only their own settings
create policy "Users can view own settings"
  on public.user_settings
  for select
  using (auth.uid() = user_id);

create policy "Users can insert own settings"
  on public.user_settings
  for insert
  with check (auth.uid() = user_id);

create policy "Users can update own settings"
  on public.user_settings
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 7. HISTORY SESSIONS TABLE (Cloud History Foundation for Phase C)
create table if not exists public.history_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  experience_id text not null,
  experience_title text not null,
  action text,
  input_data jsonb not null default '{}'::jsonb,
  result_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.history_sessions enable row level security;

-- RLS Policy: Users can read/insert/update/delete only their own cloud history sessions
create policy "Users manage own history sessions"
  on public.history_sessions
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 8. ANNOUNCEMENTS TABLE (Phase D.0)
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  message text not null,
  type text not null default 'info' check (type in ('info', 'success', 'warning', 'important')),
  is_active boolean not null default false,
  starts_at timestamptz null,
  expires_at timestamptz null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.announcements enable row level security;

-- anon must never execute is_admin() (revoked in 20260810000001); admins
-- see all rows via "Admins manage announcements" (migration 20260810000005)
create policy "Anyone can view active announcements"
  on public.announcements
  for select
  using (
    (is_active = true
    and (starts_at is null or starts_at <= now())
    and (expires_at is null or expires_at > now()))
  );

create policy "Admins manage announcements"
  on public.announcements
  for all
  using (public.is_admin())
  with check (public.is_admin());

-- 9. ANNOUNCEMENT DISMISSALS TABLE
create table if not exists public.announcement_dismissals (
  announcement_id uuid references public.announcements(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  dismissed_at timestamptz not null default now(),
  primary key (announcement_id, user_id)
);

alter table public.announcement_dismissals enable row level security;

create policy "Users manage own announcement dismissals"
  on public.announcement_dismissals
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 10. BADGES TABLE
create table if not exists public.badges (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text not null,
  icon text not null default 'award',
  rarity text not null default 'common' check (rarity in ('common', 'rare', 'epic', 'legendary', 'admin')),
  visual_variant text not null default 'cyan' check (visual_variant in ('cyan', 'violet', 'emerald', 'amber', 'rose', 'gold_shimmer')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.badges enable row level security;

-- anon must never execute is_admin() (revoked in 20260810000001); admins
-- see all rows via "Admins manage badges" (migration 20260810000005)
create policy "Anyone can view active badges"
  on public.badges
  for select
  using (is_active = true);

create policy "Admins manage badges"
  on public.badges
  for all
  using (public.is_admin())
  with check (public.is_admin());

-- Seed 5 normal badges + 1 exclusive admin badge (Total 6 badges)
insert into public.badges (slug, name, description, icon, rarity, visual_variant)
values
  ('explorer', 'Cognitive Explorer', 'Awarded for investigating diverse domain trajectories across MINDSPACE.', 'compass', 'common', 'cyan'),
  ('thinker', 'Deep Thinker', 'Awarded for completing complex mental modeling and scenario analysis.', 'brain', 'rare', 'violet'),
  ('investigator', 'Lead Investigator', 'Awarded for thorough analysis and empirical evidence evaluation.', 'search', 'rare', 'emerald'),
  ('builder', 'System Architect', 'Awarded for constructing advanced structured thought frameworks.', 'cpu', 'epic', 'amber'),
  ('challenger', 'Counterfactual Challenger', 'Awarded for pushing past conventional boundaries and challenging assumptions.', 'zap', 'rare', 'rose'),
  ('admin_core', 'MINDSPACE Administrator', 'Exclusive developer badge denoting core platform authorization.', 'shield', 'admin', 'gold_shimmer')
on conflict (slug) do nothing;

-- 11. USER BADGES TABLE
create table if not exists public.user_badges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  badge_id uuid not null references public.badges(id) on delete cascade,
  awarded_by uuid references public.profiles(id) on delete set null,
  awarded_at timestamptz not null default now(),
  note text null,
  unique(user_id, badge_id)
);

alter table public.user_badges enable row level security;

create policy "Users and admins can view user badges"
  on public.user_badges
  for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Admins manage user badges"
  on public.user_badges
  for all
  using (public.is_admin())
  with check (public.is_admin());

-- 12. BADGE REQUESTS TABLE
create table if not exists public.badge_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  badge_id uuid not null references public.badges(id) on delete cascade,
  reason text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz null,
  admin_note text null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.badge_requests enable row level security;

create policy "Users and admins view badge requests"
  on public.badge_requests
  for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Users create own badge requests"
  on public.badge_requests
  for insert
  with check (
    auth.uid() = user_id
    and status = 'pending'
    and badge_id in (
      select id from public.badges
      where rarity != 'admin' and is_active = true
    )
  );

create policy "Admins review badge requests"
  on public.badge_requests
  for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins delete badge requests"
  on public.badge_requests
  for delete
  using (public.is_admin());

-- 13. ADMIN AUDIT LOG TABLE (Immutable)
create table if not exists public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid not null references public.profiles(id) on delete cascade,
  action text not null,
  target_type text null,
  target_id uuid null,
  metadata jsonb null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.admin_audit_log enable row level security;

create policy "Admins view audit log"
  on public.admin_audit_log
  for select
  using (public.is_admin());

create or replace function public.log_admin_action(
  p_action text,
  p_target_type text default null,
  p_target_id uuid default null,
  p_metadata jsonb default '{}'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid;
  log_id uuid;
begin
  caller_id := auth.uid();
  if caller_id is null or not public.is_admin() then
    raise exception 'Unauthorized: Caller is not an administrator.';
  end if;

  insert into public.admin_audit_log (
    admin_user_id,
    action,
    target_type,
    target_id,
    metadata
  )
  values (
    caller_id,
    p_action,
    p_target_type,
    p_target_id,
    p_metadata
  )
  returning id into log_id;

  return log_id;
end;
$$;

revoke execute on function public.log_admin_action(text, text, uuid, jsonb) from public, anon;
grant execute on function public.log_admin_action(text, text, uuid, jsonb) to authenticated;

-- =====================================================================
-- TABLE PRIVILEGES (Phase D.1.1)
-- Restores required PostgreSQL table privileges so the existing RLS
-- policies above can evaluate. Does NOT alter RLS authorization —
-- RLS remains the row-level boundary; these grants only allow each role
-- to attempt the operation types its existing policies cover.
-- Mirrors supabase/migrations/20260810000004_database_privileges.sql
-- =====================================================================

-- PROFILES (private; select own-or-admin, update own, admin manage)
grant select on public.profiles to authenticated;
grant update on public.profiles to authenticated;
-- Server-only username -> id resolution for the login flow
grant select on public.profiles to service_role;

-- USER SETTINGS (private per-user)
grant select, insert, update on public.user_settings to authenticated;

-- HISTORY SESSIONS (private per-user cloud history)
grant select, insert, update, delete on public.history_sessions to authenticated;

-- ANNOUNCEMENTS (public read of active rows, admin write)
grant select on public.announcements to anon, authenticated;
grant insert, update, delete on public.announcements to authenticated;

-- ANNOUNCEMENT DISMISSALS (private per-user)
grant select, insert, update, delete on public.announcement_dismissals to authenticated;

-- BADGES (public read of active rows, admin write)
grant select on public.badges to anon, authenticated;
grant insert, update, delete on public.badges to authenticated;

-- USER BADGES (own-or-admin read, admin manage)
grant select, insert, update, delete on public.user_badges to authenticated;

-- BADGE REQUESTS (own read/create, admin review)
grant select, insert, update, delete on public.badge_requests to authenticated;

-- ADMIN AUDIT LOG (immutable; admin read via RLS, writes only via
-- SECURITY DEFINER log_admin_action() — no write grants to any role)
grant select on public.admin_audit_log to authenticated;
