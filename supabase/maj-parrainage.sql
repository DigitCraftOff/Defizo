-- Défizo, mise à jour : le parrainage. À passer après maj-social.sql. Peut être relancé sans risque.
begin;
-- Les quatre récompenses (elles ne s'achètent pas).
insert into public.objets values
 ('h_parrain','chapeau','Haut-de-forme doré',0,1,'parrain',-2),
 ('k_minizo','compagnon','Mini Zo',0,1,'minizo',-2),
 ('x_or','aura','Pluie d’or',0,1,'or',-2),
 ('t_ambassadeur','titre','Ambassadeur',0,1,'Ambassadeur',-2)
on conflict (id) do nothing;

create table if not exists public.parrainages (
  filleul uuid primary key references public.profils(id) on delete cascade,
  parrain uuid not null references public.profils(id) on delete cascade,
  cree timestamptz not null default now(), valide timestamptz, check (filleul <> parrain));
alter table public.parrainages enable row level security;

-- Le lien d'un ami : une demande d'ami dans tous les cas, et un parrainage si le compte vient d'être créé.
create or replace function public.parrainer(p_pseudo text) returns text
language plpgsql security definer set search_path = public as $$
declare moi uuid := auth.uid(); p uuid := id_de(p_pseudo); ne timestamptz;
begin
  select cree into ne from profils where id = moi;
  if ne is null then raise exception 'pseudo requis'; end if;
  if p is null or p = moi then raise exception 'lien non valable'; end if;
  insert into amis(joueur, ami) values (moi, p) on conflict do nothing;
  if ne < now() - interval '3 days' or exists (select 1 from suspendus where joueur in (moi, p))
     or exists (select 1 from parrainages where filleul = moi or (filleul = p and parrain = moi)) then return 'ami'; end if;
  insert into parrainages(filleul, parrain) values (moi, p);
  return 'filleul';
end $$;

-- Validé dès que le filleul a 10 minutes de vrai jeu (temps compté par le serveur).
create or replace function public.valider_parrainage() returns trigger
language plpgsql security definer set search_path = public as $$
declare x parrainages%rowtype; n int;
begin
  select * into x from parrainages where filleul = new.joueur and valide is null for update;
  if not found or (select coalesce(sum(secondes), 0) from activite where joueur = new.joueur) < 600 then return new; end if;
  update parrainages set valide = now() where filleul = x.filleul;
  update profils set pieces = pieces + 200 where id = x.filleul;
  select count(*) into n from parrainages where parrain = x.parrain and valide is not null;
  if n <= 20 then update profils set pieces = pieces + 300 where id = x.parrain; end if;   -- au-delà de 20, plus de jetons
  insert into possessions select x.parrain, o from (values (3, 'k_minizo'), (5, 'h_parrain'), (10, 'x_or'), (10, 't_ambassadeur')) r(seuil, o)
  where n >= r.seuil on conflict do nothing;
  return new;
end $$;
drop trigger if exists activite_parrainage on public.activite;
create trigger activite_parrainage after insert or update of secondes on public.activite for each row execute function public.valider_parrainage();

create or replace function public.mon_parrainage() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'valides', (select count(*) from parrainages where parrain = auth.uid() and valide is not null),
    'attente', (select coalesce(jsonb_agg(jsonb_build_object('pseudo', p.pseudo,
        'minutes', (select coalesce(sum(a.secondes), 0) / 60 from activite a where a.joueur = p.id)) order by x.cree desc), '[]')
      from parrainages x join profils p on p.id = x.filleul where x.parrain = auth.uid() and x.valide is null))
$$;

revoke execute on function public.parrainer(text), public.valider_parrainage(), public.mon_parrainage() from public, anon, authenticated;
grant execute on function public.parrainer(text), public.mon_parrainage() to authenticated;
commit;
