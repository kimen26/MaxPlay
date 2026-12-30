-- 014_acces_site.sql : qui peut ouvrir maxplay.maxworld.app (D-021).
-- L'inscription est ouverte sur ce projet : avoir un compte ne suffit donc pas pour entrer.
-- Aucun effet sur l'ancien site ni sur les tables existantes.
-- Autoriser un parent :  insert into public.acces_site (user_id) select id from auth.users where email = '…';

create table if not exists public.acces_site (
  user_id   uuid primary key references auth.users(id) on delete cascade,
  ajoute_le timestamptz not null default now()
);
alter table public.acces_site enable row level security;
revoke all on public.acces_site from anon, authenticated; -- aucune policy : seule la fonction la lit

create or replace function public.est_autorise() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.acces_site where user_id = (select auth.uid())) $$;

revoke execute on function public.est_autorise() from public, anon;
grant execute on function public.est_autorise() to authenticated;
