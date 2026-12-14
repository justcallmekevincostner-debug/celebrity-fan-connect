-- Kevin Costner Career & Fan Guide: secure admin foundation
-- Run this in Supabase SQL Editor after creating the project.
-- Create the first admin user in Supabase Authentication first, then
-- replace the UUID below with that user's auth.users id and run the INSERT.

create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_site_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_site_admin() from public;
grant execute on function public.is_site_admin() to authenticated;

alter table public.admin_users enable row level security;
drop policy if exists "Admins can view own admin record" on public.admin_users;
create policy "Admins can view own admin record"
on public.admin_users for select to authenticated
using (user_id = auth.uid());

create table if not exists public.site_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  summary text not null default '',
  body text not null default '',
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.site_posts enable row level security;
drop policy if exists "Anyone can read published posts" on public.site_posts;
create policy "Anyone can read published posts"
on public.site_posts for select
using (status = 'published');
drop policy if exists "Admins can manage posts" on public.site_posts;
create policy "Admins can manage posts"
on public.site_posts for all to authenticated
using (public.is_site_admin())
with check (public.is_site_admin());

create table if not exists public.fan_submissions (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  message text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

alter table public.fan_submissions enable row level security;
drop policy if exists "Admins can review submissions" on public.fan_submissions;
create policy "Admins can review submissions"
on public.fan_submissions for all to authenticated
using (public.is_site_admin())
with check (public.is_site_admin());

-- First admin setup:
-- 1) Create the admin account under Authentication > Users.
-- 2) Copy that user's UUID.
-- 3) Run this with the real UUID:
-- insert into public.admin_users (user_id)
-- values ('00000000-0000-0000-0000-000000000000');
