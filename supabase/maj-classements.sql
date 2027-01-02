-- Défizo : le classement des jetons récoltés. Peut être relancé.
begin;
-- Ce que chaque joueur a gagné, jour par jour. Dépenser ne retire rien.
create table if not exists public.recoltes (
  joueur uuid not null references public.profils(id) on delete cascade, jour date not null, jetons bigint not null default 0,
  primary key (joueur, jour));
alter table public.recoltes enable row level security;
revoke all on public.recoltes from anon, authenticated;

-- Au premier passage seulement : le solde actuel sert de point de départ (compté « depuis toujours », pas sur 7 jours).
insert into public.recoltes select id, date '2000-01-01', pieces from public.profils
  where pieces > 0 and not exists (select 1 from public.recoltes)
    and id not in (select joueur from public.suspendus);

create or replace function public.noter_recolte() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.pieces > old.pieces and not exists (select 1 from suspendus where joueur = new.id) then
    insert into recoltes as r values (new.id, aujourdhui(), new.pieces - old.pieces)
    on conflict (joueur, jour) do update set jetons = r.jetons + excluded.jetons;
  end if;
  return null;
end $$;
drop trigger if exists profils_recolte on public.profils;
create trigger profils_recolte after update of pieces on public.profils for each row execute function public.noter_recolte();

-- Un joueur suspendu disparaît aussi de ce classement.
create or replace function public.effacer_recoltes() returns trigger language plpgsql security definer set search_path = public as $$
begin delete from recoltes where joueur = new.joueur; return null; end $$;
drop trigger if exists suspendus_recoltes on public.suspendus;
create trigger suspendus_recoltes after insert on public.suspendus for each row execute function public.effacer_recoltes();

drop function if exists public.classement_jetons(int);
create function public.classement_jetons(p_jours int default null)
returns table (rang bigint, pseudo text, jetons bigint, moi boolean, avatar text, couleur text, titre text, niveau int, cadre text, perso jsonb)
language sql stable security definer set search_path = public as $$
  select * from (
    select rank() over (order by sum(c.jetons) desc) as rang, p.pseudo, sum(c.jetons)::bigint as jetons,
           coalesce(p.id = auth.uid(), false) as moi, p.avatar, p.couleur, p.titre, niveau(p.xp), p.cadre, p.perso
    from recoltes c join profils p on p.id = c.joueur
    where (p_jours is null or c.jour > aujourdhui() - p_jours)
    group by p.id
  ) t where t.rang <= 50 or t.moi order by t.rang, t.pseudo
$$;
drop function if exists public.classement_jetons_amis(int);
create function public.classement_jetons_amis(p_jours int default null)
returns table (rang bigint, pseudo text, jetons bigint, moi boolean, avatar text, couleur text, titre text, niveau int, cadre text, perso jsonb)
language sql stable security definer set search_path = public as $$
  select rank() over (order by sum(c.jetons) desc), p.pseudo, sum(c.jetons)::bigint, p.id = auth.uid(), p.avatar, p.couleur, p.titre, niveau(p.xp), p.cadre, p.perso
  from recoltes c join profils p on p.id = c.joueur
  where (p_jours is null or c.jour > aujourdhui() - p_jours)
    and (p.id = auth.uid() or p.id in (select ami from amis where joueur = auth.uid()))
  group by p.id order by 1, 2
$$;
revoke execute on function public.noter_recolte(), public.effacer_recoltes(), public.classement_jetons(int), public.classement_jetons_amis(int) from public, anon, authenticated;
grant execute on function public.classement_jetons(int) to anon, authenticated;
grant execute on function public.classement_jetons_amis(int) to authenticated;
commit;
select 'OK : le classement des jetons est en place' as verification;
