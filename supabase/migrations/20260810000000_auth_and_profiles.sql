-- =====================================================================
-- MINDSPACE DATABASE MIGRATION — AUTH, PROFILES & RLS FOUNDATION
-- Migration Version: 20260810000000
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

-- 2. ROW LEVEL SECURITY (RLS) FOR PROFILES
alter table public.profiles enable row level security;

-- RLS Policy: Public can view basic profile information
create policy "Public profiles are viewable by everyone"
  on public.profiles
  for select
  using (true);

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
create policy "Admins can perform all operations on profiles"
  on public.profiles
  for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- 3. AUTOMATIC PROFILE CREATION TRIGGER ON SIGNUP
create or replace function public.handle_new_user()
returns trigger as $$
declare
  raw_user_name text;
  clean_username text;
begin
  raw_user_name := new.raw_user_meta_data->>'username';
  if raw_user_name is null or trim(raw_user_name) = '' then
    clean_username := 'user_' || lower(substr(new.id::text, 1, 8));
  else
    clean_username := lower(trim(raw_user_name));
  end if;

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
$$ language plpgsql security definer;

-- Recreate trigger cleanly
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4. USER SETTINGS TABLE (Server-side Account Preferences)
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

-- 5. HISTORY SESSIONS TABLE (Cloud History Foundation for Phase C)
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
