-- =====================================================================
-- MINDSPACE DATABASE MIGRATION — SECURITY DEFINER HARDENING
-- Migration Version: 20260810000001
-- Security Hardened: Phase B.2
-- =====================================================================

-- 1. DROP DEPENDENT RLS POLICIES CLEANLY
drop policy if exists "Users and admins can view profile records" on public.profiles;
drop policy if exists "Admins manage profiles" on public.profiles;

-- 2. DROP OLD FUNCTION SIGNATURES
drop function if exists public.is_admin(uuid);
drop function if exists public.is_admin();

-- 3. RECREATE HARDENED public.is_admin() (ZERO PARAMETERS & SET search_path = '')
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

-- 4. RESTRICT EXECUTE PERMISSIONS FOR public.is_admin()
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- 5. RECREATE DEPENDENT RLS POLICIES USING HARDENED public.is_admin()
create policy "Users and admins can view profile records"
  on public.profiles
  for select
  using (auth.uid() = id or public.is_admin());

create policy "Admins manage profiles"
  on public.profiles
  for all
  using (public.is_admin());

-- 6. HARDEN public.handle_new_user() TRIGGER FUNCTION (SET search_path = '')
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
