-- =====================================================================
-- MINDSPACE DATABASE MIGRATION — ADMIN CONTROL FOUNDATION
-- Migration Version: 20260810000003
-- Security Hardened: Phase D.0.1
-- =====================================================================

-- 1. ANNOUNCEMENTS TABLE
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

-- Public / Authenticated read currently eligible active announcements
create policy "Anyone can view active announcements"
  on public.announcements
  for select
  using (
    (is_active = true
    and (starts_at is null or starts_at <= now())
    and (expires_at is null or expires_at > now()))
    or public.is_admin()
  );

-- Admins can insert, update, delete announcements
create policy "Admins manage announcements"
  on public.announcements
  for all
  using (public.is_admin())
  with check (public.is_admin());

-- 2. ANNOUNCEMENT DISMISSALS TABLE
create table if not exists public.announcement_dismissals (
  announcement_id uuid references public.announcements(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  dismissed_at timestamptz not null default now(),
  primary key (announcement_id, user_id)
);

alter table public.announcement_dismissals enable row level security;

-- Users can read and insert their own dismissals
create policy "Users manage own announcement dismissals"
  on public.announcement_dismissals
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. BADGES TABLE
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

-- Anyone can view active badge definitions
create policy "Anyone can view active badges"
  on public.badges
  for select
  using (is_active = true or public.is_admin());

-- Only admins manage badge definitions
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

-- 4. USER BADGES TABLE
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

-- Users can view their own badges; public profile view will expose safe fields
create policy "Users and admins can view user badges"
  on public.user_badges
  for select
  using (auth.uid() = user_id or public.is_admin());

-- Only admins can insert, update, delete user badges
create policy "Admins manage user badges"
  on public.user_badges
  for all
  using (public.is_admin())
  with check (public.is_admin());

-- 5. BADGE REQUESTS TABLE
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

-- Users can view their own requests; admins view all
create policy "Users and admins view badge requests"
  on public.badge_requests
  for select
  using (auth.uid() = user_id or public.is_admin());

-- Users can create requests ONLY for themselves and ONLY for non-admin requestable badges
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

-- Only admins can update badge requests (approval/rejection)
create policy "Admins review badge requests"
  on public.badge_requests
  for update
  using (public.is_admin())
  with check (public.is_admin());

-- Only admins can delete badge requests
create policy "Admins delete badge requests"
  on public.badge_requests
  for delete
  using (public.is_admin());

-- 6. ADMIN AUDIT LOG TABLE (Immutable - No direct client INSERT policy)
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

-- Only admins can read audit logs
create policy "Admins view audit log"
  on public.admin_audit_log
  for select
  using (public.is_admin());

-- SECURITY DEFINER function to log admin actions safely without direct client INSERT privileges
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

-- Immutable: Zero UPDATE or DELETE policies are granted to any user.
