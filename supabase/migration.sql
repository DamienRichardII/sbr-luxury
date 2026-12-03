-- SBR LUXURY — schéma du catalogue. À coller dans Supabase > SQL Editor > Run.

create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null check (category in ('sacs','chaussures','vetements','accessoires')),
  type text not null,
  gender text not null default 'mixte' check (gender in ('femme','homme','mixte')),
  price numeric(10,2) not null check (price >= 0),
  compare_at_price numeric(10,2) check (compare_at_price is null or compare_at_price > price),
  description text not null default '',
  images text[] not null default '{}',
  colors text[] not null default '{}',
  sizes text[] not null default '{}',
  in_stock boolean not null default true,
  best_seller boolean not null default false,
  is_new boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

-- Administrateurs autorisés à modifier le catalogue
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

alter table public.products enable row level security;
alter table public.admin_users enable row level security;

drop policy if exists "lecture publique des produits publiés" on public.products;
create policy "lecture publique des produits publiés" on public.products
  for select using (published or public.is_admin());

drop policy if exists "admin ecrit les produits" on public.products;
create policy "admin ecrit les produits" on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "chacun voit sa ligne admin" on public.admin_users;
create policy "chacun voit sa ligne admin" on public.admin_users
  for select to authenticated using (user_id = auth.uid());

-- Photos produits (bucket public en lecture, écriture réservée aux admins)
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "photos lisibles par tous" on storage.objects;
create policy "photos lisibles par tous" on storage.objects
  for select using (bucket_id = 'product-images');

drop policy if exists "admin gere les photos" on storage.objects;
create policy "admin gere les photos" on storage.objects
  for all to authenticated
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

-- ÉTAPE FINALE : après avoir créé l'utilisateur de la cheffe de projet
-- (Authentication > Users > Add user, e-mail + mot de passe), exécuter en remplaçant l'e-mail :
-- insert into public.admin_users (user_id) select id from auth.users where email = 'email-de-la-cheffe@exemple.com';
