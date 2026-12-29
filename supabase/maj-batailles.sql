-- Playzo, mise à jour : batailles entre clans (3 manches, 48 heures). À passer après maj-clans.sql. Peut être relancé.
begin;
create table if not exists public.batailles (
  id bigint generated always as identity primary key,
  a bigint not null references public.clans(id) on delete cascade,   -- le clan qui défie
  b bigint not null references public.clans(id) on delete cascade,
  jeux text[], propose timestamptz not null default now(), debut timestamptz, fin timestamptz, check (a <> b));
create table if not exists public.bataille_scores (
  bataille bigint not null references public.batailles(id) on delete cascade,
  joueur uuid not null references public.profils(id) on delete cascade,
  clan bigint not null references public.clans(id) on delete cascade,
  jeu text not null, score bigint not null, primary key (bataille, joueur, jeu));
create table if not exists public.bataille_prises (
  bataille bigint not null references public.batailles(id) on delete cascade,
  joueur uuid not null references public.profils(id) on delete cascade,
  quand timestamptz not null default now(), primary key (bataille, joueur));
alter table public.batailles enable row level security;
alter table public.bataille_scores enable row level security;
alter table public.bataille_prises enable row level security;

-- Une manche : la somme des 3 meilleurs scores du clan sur ce jeu.
create or replace function public.manche(p_bataille bigint, p_clan bigint, p_jeu text) returns bigint
language sql stable security definer set search_path = public as $$
  select coalesce(sum(score), 0)::bigint from (select score from bataille_scores where bataille = p_bataille and clan = p_clan and jeu = p_jeu order by score desc limit 3) x
$$;
-- Manches gagnées par p_clan moins manches gagnées par p_autre.
create or replace function public.ecart_bataille(p_bataille bigint, p_clan bigint, p_autre bigint) returns int
language sql stable security definer set search_path = public as $$
  select coalesce(sum(sign(manche(p_bataille, p_clan, j) - manche(p_bataille, p_autre, j))), 0)::int
  from batailles b cross join unnest(b.jeux) j where b.id = p_bataille
$$;
-- Un clan est occupé s'il a une bataille en cours.
create or replace function public.en_bataille(p_clan bigint) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from batailles where (a = p_clan or b = p_clan) and fin > now())
$$;

create or replace function public.defier_clan(p_clan bigint) returns void
language plpgsql security definer set search_path = public as $$
declare m clan_membres%rowtype; autre text;
begin
  select * into m from clan_membres where joueur = auth.uid();
  if not found or m.role = 'membre' then raise exception 'réservé au chef et aux adjoints'; end if;
  select nom into autre from clans where id = p_clan;
  if autre is null or p_clan = m.clan then raise exception 'ce clan ne peut pas être défié'; end if;
  if en_bataille(m.clan) then raise exception 'ton clan a déjà une bataille en cours'; end if;
  delete from batailles where debut is null and propose < now() - interval '48 hours';
  if exists (select 1 from batailles where debut is null and ((a = m.clan and b = p_clan) or (a = p_clan and b = m.clan))) then raise exception 'un défi est déjà en attente'; end if;
  if (select count(*) from batailles where debut is null and a = m.clan) >= 3 then raise exception 'déjà 3 défis en attente'; end if;
  insert into batailles(a, b) values (m.clan, p_clan);
  insert into messages(clan, par, texte, systeme) values (m.clan, m.joueur, 'a défié le clan ' || autre, true);
end $$;

-- Le clan défié accepte ou refuse ; le clan qui a défié peut annuler.
create or replace function public.repondre_defi(p_id bigint, p_oui boolean) returns void
language plpgsql security definer set search_path = public as $$
declare m clan_membres%rowtype; x batailles%rowtype; tirage text[];
begin
  select * into m from clan_membres where joueur = auth.uid();
  if not found or m.role = 'membre' then raise exception 'réservé au chef et aux adjoints'; end if;
  select * into x from batailles where id = p_id and debut is null and propose > now() - interval '48 hours' for update;
  if not found or m.clan not in (x.a, x.b) then raise exception 'ce défi n’existe plus'; end if;
  if not p_oui then delete from batailles where id = p_id; return; end if;
  if m.clan <> x.b then raise exception 'c’est à l’autre clan de répondre'; end if;
  -- verrou sur les deux clans : pas deux batailles en même temps
  perform 1 from clans where id in (x.a, x.b) order by id for update;
  if en_bataille(x.a) or en_bataille(x.b) then raise exception 'un des deux clans a déjà une bataille en cours'; end if;
  select array_agg(j) into tirage from (select unnest(array['enretard','coincoin','gouache','gloup','alambic','estran','sablefort','lacueillette']) j order by random() limit 3) t;
  update batailles set jeux = tirage, debut = now(), fin = now() + interval '48 hours' where id = p_id;
  insert into messages(clan, par, texte, systeme)
    select c.id, m.joueur, 'La bataille commence contre ' || o.nom, true
    from clans c join clans o on o.id = case when c.id = x.a then x.b else x.a end where c.id in (x.a, x.b);
end $$;

-- Le score d'une partie jouée pendant la bataille. Réservé aux membres présents au début.
create or replace function public.jouer_bataille(p_jeu text, p_score bigint) returns boolean
language plpgsql security definer set search_path = public as $$
declare moi uuid := auth.uid(); m clan_membres%rowtype; x batailles%rowtype; r regles_jeux%rowtype; s int;
begin
  select * into m from clan_membres where joueur = moi;
  if not found or p_score is null or p_score <= 0 then return false; end if;
  if exists (select 1 from suspendus where joueur = moi) then return false; end if;
  select * into x from batailles where (a = m.clan or b = m.clan) and fin > now() and p_jeu = any(jeux);
  if not found or m.rejoint > x.debut then return false; end if;
  if p_score > (select plafond from jeux where id = p_jeu) then return false; end if;
  select * into r from regles_jeux where jeu = p_jeu;
  if found then
    select coalesce(sum(secondes), 0) into s from activite where joueur = moi and jeu = p_jeu and jour >= (x.debut at time zone 'Europe/Paris')::date;
    if p_score > r.base + r.par_seconde * s then return false; end if;
  end if;
  insert into bataille_scores values (x.id, moi, m.clan, p_jeu, p_score)
    on conflict (bataille, joueur, jeu) do update set score = excluded.score where excluded.score > bataille_scores.score;
  return found;
end $$;

create or replace function public.batailles_clan() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare m clan_membres%rowtype; x batailles%rowtype; adv bigint; encours jsonb;
begin
  select * into m from clan_membres where joueur = auth.uid();
  if not found then return null; end if;
  select * into x from batailles where (a = m.clan or b = m.clan) and fin > now();
  if found then
    adv := case when x.a = m.clan then x.b else x.a end;
    encours := jsonb_build_object('id', x.id, 'reste', floor(extract(epoch from x.fin - now()))::bigint, 'peut_jouer', m.rejoint <= x.debut,
      'adversaire', (select jsonb_build_object('nom', nom, 'sigle', sigle, 'embleme', embleme, 'couleur', couleur) from clans where id = adv),
      'manches', (select jsonb_agg(jsonb_build_object('jeu', j, 'nous', manche(x.id, m.clan, j), 'eux', manche(x.id, adv, j),
          'mien', (select score from bataille_scores where bataille = x.id and joueur = m.joueur and jeu = j),
          'joueurs', (select coalesce(jsonb_agg(jsonb_build_object('pseudo', p.pseudo, 'score', s.score) order by s.score desc), '[]')
             from bataille_scores s join profils p on p.id = s.joueur where s.bataille = x.id and s.clan = m.clan and s.jeu = j)) order by o)
        from unnest(x.jeux) with ordinality u(j, o)));
  end if;
  return jsonb_build_object('en_cours', encours,
    'defis', (select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'recu', t.b = m.clan, 'nom', c.nom, 'sigle', c.sigle, 'embleme', c.embleme, 'couleur', c.couleur) order by t.propose desc), '[]')
      from batailles t join clans c on c.id = case when t.a = m.clan then t.b else t.a end
      where t.debut is null and (t.a = m.clan or t.b = m.clan) and t.propose > now() - interval '48 hours'),
    'passees', (select coalesce(jsonb_agg(y.j order by y.fin desc), '[]') from (
      select t.fin, jsonb_build_object('id', t.id, 'nom', c.nom, 'ecart', ecart_bataille(t.id, m.clan, c.id),
        'joue', exists (select 1 from bataille_scores where bataille = t.id and joueur = m.joueur and clan = m.clan),
        'pris', exists (select 1 from bataille_prises where bataille = t.id and joueur = m.joueur)) as j
      from batailles t join clans c on c.id = case when t.a = m.clan then t.b else t.a end
      where (t.a = m.clan or t.b = m.clan) and t.fin <= now() order by t.fin desc limit 10) y),
    'bilan', (select jsonb_build_object('v', count(*) filter (where e > 0), 'n', count(*) filter (where e = 0), 'd', count(*) filter (where e < 0))
      from (select ecart_bataille(t.id, m.clan, case when t.a = m.clan then t.b else t.a end) e from batailles t where (t.a = m.clan or t.b = m.clan) and t.fin <= now()) z));
end $$;

-- 200 jetons pour une victoire, 100 pour une égalité, 50 pour avoir combattu. Trois récompenses au plus sur 7 jours.
create or replace function public.reclamer_bataille(p_id bigint) returns int
language plpgsql security definer set search_path = public as $$
declare moi uuid := auth.uid(); x batailles%rowtype; c bigint; e int; gain int;
begin
  perform 1 from profils where id = moi for update;
  select * into x from batailles where id = p_id and fin <= now();
  if not found then raise exception 'la bataille n’est pas finie'; end if;
  select clan into c from bataille_scores where bataille = p_id and joueur = moi limit 1;
  if c is null then raise exception 'tu n’as pas joué cette bataille'; end if;
  if (select count(*) from bataille_prises where joueur = moi and quand > now() - interval '7 days') >= 3 then raise exception 'déjà 3 récompenses de bataille cette semaine'; end if;
  insert into bataille_prises(bataille, joueur) values (p_id, moi) on conflict do nothing;
  if not found then raise exception 'récompense déjà prise'; end if;
  e := ecart_bataille(p_id, c, case when x.a = c then x.b else x.a end);
  gain := case when e > 0 then 200 when e = 0 then 100 else 50 end;
  update profils set pieces = pieces + gain where id = moi;
  return gain;
end $$;

-- La pastille « Clan » compte aussi les défis reçus.
create or replace function public.non_lus() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'clan', (select count(*) from messages m join clan_membres k on k.clan = m.clan and k.joueur = auth.uid()
             where m.par <> auth.uid() and not m.systeme and not m.efface and m.quand > k.rejoint
               and m.id > coalesce((select dernier from messages_lus where joueur = auth.uid() and canal = 'clan'), 0)),
    'demandes', (select count(*) from clan_demandes d join clan_membres k on k.clan = d.clan and k.joueur = auth.uid() and k.role <> 'membre'),
    'defis', (select count(*) from batailles t join clan_membres k on k.clan = t.b and k.joueur = auth.uid() and k.role <> 'membre'
              where t.debut is null and t.propose > now() - interval '48 hours'),
    'amis', (select coalesce(jsonb_object_agg(x.pseudo, x.n), '{}') from (
      select p.pseudo, count(*) as n from messages m join profils p on p.id = m.par
      where m.a = auth.uid() and not m.efface and sont_amis(auth.uid(), m.par)
        and m.id > coalesce((select dernier from messages_lus where joueur = auth.uid() and canal = 'a:' || m.par), 0)
      group by p.pseudo) x))
$$;

revoke execute on function public.manche(bigint,bigint,text), public.ecart_bataille(bigint,bigint,bigint), public.en_bataille(bigint),
  public.defier_clan(bigint), public.repondre_defi(bigint,boolean), public.jouer_bataille(text,bigint), public.batailles_clan(), public.reclamer_bataille(bigint)
  from public, anon, authenticated;
grant execute on function public.defier_clan(bigint), public.repondre_defi(bigint,boolean), public.jouer_bataille(text,bigint), public.batailles_clan(), public.reclamer_bataille(bigint) to authenticated;
commit;
