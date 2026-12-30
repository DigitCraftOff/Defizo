-- Défizo, mise à jour : progression des amis et des filleuls, classement et nouvelles entre amis.
-- À passer après maj-parrainage.sql. Peut être relancé sans risque.
begin;

-- Moi et mes amis (des deux côtés), avec de quoi les classer.
create or replace function public.amis_vue() returns jsonb
language sql stable security definer set search_path = public as $$
  with g as (
    select auth.uid() as id where exists (select 1 from profils where id = auth.uid())
    union select a.ami from amis a where a.joueur = auth.uid() and sont_amis(a.joueur, a.ami))
  select coalesce(jsonb_agg(jsonb_build_object(
    'pseudo', p.pseudo, 'moi', p.id = auth.uid(), 'avatar', p.avatar, 'perso', p.perso, 'titre', p.titre, 'niveau', niveau(p.xp), 'xp', p.xp,
    'semaine', (select coalesce(sum(secondes), 0) from activite where joueur = p.id and jour > aujourdhui() - 7),
    'total', (select coalesce(sum(secondes), 0) from activite where joueur = p.id),
    'jeux', (select count(distinct jeu) from activite where joueur = p.id and secondes >= 60),
    'devant', (select count(*) from records m join records l on l.jeu = m.jeu and l.joueur = p.id where m.joueur = auth.uid() and p.id <> auth.uid() and m.score > l.score),
    'derriere', (select count(*) from records m join records l on l.jeu = m.jeu and l.joueur = p.id where m.joueur = auth.uid() and p.id <> auth.uid() and m.score < l.score))
    order by lower(p.pseudo)), '[]')
  from g join profils p on p.id = g.id
$$;

-- Les derniers records de mes amis (14 jours).
create or replace function public.fil_amis() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(x.j order by x.quand desc), '[]') from (
    select r.quand, jsonb_build_object('pseudo', p.pseudo, 'avatar', p.avatar, 'perso', p.perso, 'jeu', r.jeu, 'score', r.score,
      'il_y_a', floor(extract(epoch from now() - r.quand))::bigint,
      'mien', (select score from records where joueur = auth.uid() and jeu = r.jeu)) as j
    from records r join profils p on p.id = r.joueur
    where r.joueur <> auth.uid() and sont_amis(auth.uid(), r.joueur) and r.quand > now() - interval '14 days'
    order by r.quand desc limit 30) x
$$;

-- Paliers des filleuls : 0, puis 1 au niveau 5 (200 jetons au parrain), 2 au niveau 10 (500 de plus).
alter table public.parrainages add column if not exists palier int not null default 0;
create or replace function public.palier_filleul() returns trigger
language plpgsql security definer set search_path = public as $$
declare x parrainages%rowtype; n int := niveau(new.xp); vise int;
begin
  if n < 5 then return new; end if;
  vise := case when n >= 10 then 2 else 1 end;
  select * into x from parrainages where filleul = new.id and valide is not null and palier < vise for update;
  if not found then return new; end if;
  update parrainages set palier = vise where filleul = new.id;
  -- seuls les 20 premiers parrainages validés rapportent des jetons
  if (select count(*) from parrainages where parrain = x.parrain and (valide, filleul) <= (x.valide, x.filleul)) <= 20 then
    update profils set pieces = pieces + case when x.palier = 0 then 200 else 0 end + case when vise = 2 then 500 else 0 end where id = x.parrain;
  end if;
  return new;
end $$;
drop trigger if exists profils_palier_filleul on public.profils;
create trigger profils_palier_filleul after update of xp on public.profils for each row execute function public.palier_filleul();

-- La progression de ceux que j'ai parrainés. La présence n'apparaît que si l'on est amis des deux côtés.
create or replace function public.mes_filleuls() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'pseudo', p.pseudo, 'avatar', p.avatar, 'perso', p.perso, 'titre', p.titre, 'niveau', niveau(p.xp), 'xp', p.xp,
    'total', (select coalesce(sum(secondes), 0) from activite where joueur = p.id),
    'semaine', (select coalesce(sum(secondes), 0) from activite where joueur = p.id and jour > aujourdhui() - 7),
    'jeux', (select count(distinct jeu) from activite where joueur = p.id and secondes >= 60),
    'valide', x.valide is not null, 'palier', x.palier,
    'ami', sont_amis(x.parrain, x.filleul),
    'en_ligne', sont_amis(x.parrain, x.filleul) and coalesce(p.vu_le > now() - interval '2 minutes', false),
    'vu', case when sont_amis(x.parrain, x.filleul) then floor(extract(epoch from now() - p.vu_le))::bigint end)
    order by x.cree desc), '[]')
  from parrainages x join profils p on p.id = x.filleul where x.parrain = auth.uid()
$$;

revoke execute on function public.amis_vue(), public.fil_amis(), public.mes_filleuls(), public.palier_filleul() from public, anon, authenticated;
grant execute on function public.amis_vue(), public.fil_amis(), public.mes_filleuls() to authenticated;
commit;
