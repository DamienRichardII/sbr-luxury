-- SBR LUXURY — migration 2 : droits d'accès, réglages du site, pages, commandes, promotions.
-- À coller dans Supabase > SQL Editor > Run (peut être relancée sans risque).

-- 1) Droits d'accès à l'API (nécessaires sur les projets récents)
grant usage on schema public to anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select on public.admin_users to authenticated;

-- 2) Promotions : date de fin (le site revient seul au prix normal après cette date)
alter table public.products add column if not exists promo_ends_at timestamptz;

-- 3) Réglages du site (une seule ligne, clé « main »)
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;
grant select on public.site_settings to anon, authenticated;
grant insert, update, delete on public.site_settings to authenticated;
drop policy if exists "lecture publique des reglages" on public.site_settings;
create policy "lecture publique des reglages" on public.site_settings for select using (true);
drop policy if exists "admin ecrit les reglages" on public.site_settings;
create policy "admin ecrit les reglages" on public.site_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 4) Pages de texte (FAQ, histoire, CGV, retours, livraison, confidentialité)
create table if not exists public.pages (
  slug text primary key check (slug in ('faq','histoire','cgv','retours','livraison','confidentialite')),
  title text not null,
  body text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.pages enable row level security;
grant select on public.pages to anon, authenticated;
grant insert, update, delete on public.pages to authenticated;
drop policy if exists "lecture publique des pages" on public.pages;
create policy "lecture publique des pages" on public.pages for select using (true);
drop policy if exists "admin ecrit les pages" on public.pages;
create policy "admin ecrit les pages" on public.pages
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 5) Commandes envoyées par WhatsApp (registre)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  created_at timestamptz not null default now(),
  status text not null default 'a_confirmer' check (status in ('a_confirmer','payee','expediee','annulee')),
  customer_name text not null default '',
  customer_phone text not null default '',
  note text not null default '',
  items jsonb not null,
  total numeric(10,2) not null check (total >= 0 and total < 100000)
);
alter table public.orders enable row level security;
grant insert on public.orders to anon, authenticated;
grant select, update, delete on public.orders to authenticated;
drop policy if exists "tout le monde peut enregistrer une commande" on public.orders;
create policy "tout le monde peut enregistrer une commande" on public.orders
  for insert to anon, authenticated
  with check (
    status = 'a_confirmer' and customer_name = '' and customer_phone = '' and note = ''
    and jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 30
  );
drop policy if exists "admin gere les commandes" on public.orders;
create policy "admin gere les commandes" on public.orders
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
