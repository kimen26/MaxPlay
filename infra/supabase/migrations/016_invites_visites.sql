-- 016_invites_visites.sql : autoriser quelqu'un par son adresse, et noter les jours de visite (D-022).
-- Rejouable. Aucun effet sur l'ancien site ni sur les tables de jeu.
create schema if not exists prive;
revoke all on schema prive from public, anon, authenticated;

create table if not exists prive.invites ( -- adresses autorisées dont le compte n'existe pas encore
  mail      text primary key check (mail = lower(trim(mail))),
  ajoute_le timestamptz not null default now()
);
create table if not exists prive.visites ( -- une ligne par personne et par jour, rien de plus précis
  personne uuid not null references auth.users(id) on delete cascade,
  jour     date not null default current_date,
  primary key (personne, jour)
);
alter table prive.invites enable row level security;
alter table prive.visites enable row level security;
revoke all on prive.invites, prive.visites from public, anon, authenticated;

-- Un invité devient autorisé à sa première connexion. Seule une adresse confirmée compte.
create or replace function public.est_autorise() returns boolean
language plpgsql volatile security definer set search_path = '' as $$
begin
  if exists (select 1 from public.acces_site where user_id = auth.uid()) then return true; end if;
  insert into public.acces_site (user_id)
    select u.id from auth.users u join prive.invites i on i.mail = lower(u.email)
    where u.id = auth.uid() and u.email_confirmed_at is not null
    on conflict do nothing;
  return exists (select 1 from public.acces_site where user_id = auth.uid());
end $$;
revoke execute on function public.est_autorise() from public, anon;
grant execute on function public.est_autorise() to authenticated;

-- Appelée par le portier une fois par jour et par personne.
create or replace function public.acces_ouvert(personne uuid) returns boolean
language plpgsql volatile security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.acces_site where user_id = acces_ouvert.personne) then return false; end if;
  insert into prive.visites (personne) values (acces_ouvert.personne) on conflict do nothing;
  return true;
end $$;
revoke execute on function public.acces_ouvert(uuid) from public, authenticated;
grant execute on function public.acces_ouvert(uuid) to anon;
