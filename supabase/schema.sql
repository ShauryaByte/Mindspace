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
