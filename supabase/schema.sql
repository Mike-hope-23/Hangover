-- ============================================================
-- Run this once in Supabase > SQL Editor (use a NEW project for this client).
-- ============================================================

create extension if not exists pgcrypto;

-- Who may edit content: users whose app_metadata.role = 'admin'.
-- app_metadata can only be changed from the dashboard / service role,
-- so a random visitor who signs up can NOT become an admin.
create or replace function public.is_admin() returns boolean
language sql stable as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
$$;

-- ---------- Tables ----------
create table if not exists public.events (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  event_date  date not null,
  date_text   text,                      -- optional wording, e.g. "Σάββατο 14 Μαρτίου, 21:00"
  venue       text,
  description text not null default '',
  poster_url  text,
  published   boolean not null default true,
  created_at  timestamptz not null default now()
);

create table if not exists public.links (
  id         uuid primary key default gen_random_uuid(),
  event_id   uuid references public.events(id) on delete cascade, -- null = shown on the main event
  label      text not null,
  url        text not null,
  kind       text not null default 'link' check (kind in ('link', 'sponsor')),
  logo_url   text,
  visible    boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id            int primary key default 1 check (id = 1),
  brand_name    text,
  instagram_url text,
  banner_url    text,
  banner_link   text
);
insert into public.site_settings (id) values (1) on conflict do nothing;

-- ---------- Row Level Security ----------
alter table public.events        enable row level security;
alter table public.links         enable row level security;
alter table public.site_settings enable row level security;

create policy "events: public read published" on public.events
  for select using (published or public.is_admin());
create policy "events: admin write" on public.events
  for all using (public.is_admin()) with check (public.is_admin());

create policy "links: public read visible" on public.links
  for select using (visible or public.is_admin());
create policy "links: admin write" on public.links
  for all using (public.is_admin()) with check (public.is_admin());

create policy "settings: public read" on public.site_settings
  for select using (true);
create policy "settings: admin write" on public.site_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------- Storage (posters, sponsor logos, banner) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('assets', 'assets', true, 15728640, array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'])
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "assets: admin upload" on storage.objects
  for insert to authenticated with check (bucket_id = 'assets' and public.is_admin());
create policy "assets: admin update" on storage.objects
  for update to authenticated using (bucket_id = 'assets' and public.is_admin());
create policy "assets: admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'assets' and public.is_admin());

-- ============================================================
-- AFTER running the above:
-- 1. Supabase > Authentication > Users > Add user (email + password for the client).
-- 2. Make that user an admin (change the email):
--
--    update auth.users
--       set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
--     where email = 'client@example.com';
--
-- 3. The user must sign out and in again for the role to take effect.
-- ============================================================
