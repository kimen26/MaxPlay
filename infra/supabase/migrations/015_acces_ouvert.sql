-- 015_acces_ouvert.sql : le portier revérifie chaque jour qu'une personne est toujours dans acces_site (D-021).
-- Retirer sa ligne de acces_site ferme donc son accès en 24 h au plus, sans toucher aux autres.
-- Appelée par le portier sans session : ne répond que oui ou non, pour un identifiant qu'il faut déjà connaître.
create or replace function public.acces_ouvert(personne uuid) returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.acces_site where user_id = personne) $$;

revoke execute on function public.acces_ouvert(uuid) from public, authenticated;
grant execute on function public.acces_ouvert(uuid) to anon;
