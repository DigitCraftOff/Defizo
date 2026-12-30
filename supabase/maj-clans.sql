-- Défizo, mise à jour : clans (équipes), discussion de clan et messages privés entre amis.
-- À passer après maj-paiement.sql (donc après playzo-a-coller.sql). Peut être relancé sans risque.
begin;

create table if not exists public.clans (
  id bigint generated always as identity primary key,
  nom text not null, sigle text not null, embleme text not null default 'eclair', couleur int not null default 0,
  description text not null default '', ouvert boolean not null default true,
  chef uuid references public.profils(id) on delete set null,
  points bigint not null default 0, cree timestamptz not null default now());
create unique index if not exists clans_nom on public.clans (lower(nom));
create unique index if not exists clans_sigle on public.clans (lower(sigle));
create table if not exists public.clan_membres (
  joueur uuid primary key references public.profils(id) on delete cascade,
  clan bigint not null references public.clans(id) on delete cascade,
  role text not null default 'membre' check (role in ('chef','adjoint','membre')),
  points bigint not null default 0, rejoint timestamptz not null default now());
create index if not exists clan_membres_clan on public.clan_membres (clan);
create table if not exists public.clan_demandes (
  clan bigint not null references public.clans(id) on delete cascade,
  joueur uuid not null references public.profils(id) on delete cascade,
  quand timestamptz not null default now(), primary key (clan, joueur));
create table if not exists public.clan_exclus (
  clan bigint not null references public.clans(id) on delete cascade,
  joueur uuid not null references public.profils(id) on delete cascade,
  jusque timestamptz not null, primary key (clan, joueur));
-- Points gagnés pour un clan, semaine par semaine (semaine = date du lundi).
create table if not exists public.clan_semaines (
  clan bigint not null references public.clans(id) on delete cascade, semaine date not null,
  joueur uuid not null references public.profils(id) on delete cascade,
  points int not null default 0, primary key (clan, semaine, joueur));
-- Un coffre par joueur, par palier et par semaine, même en changeant de clan.
create table if not exists public.clan_coffres (
  joueur uuid not null references public.profils(id) on delete cascade, semaine date not null, palier int not null,
  primary key (joueur, semaine, palier));

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  clan bigint references public.clans(id) on delete cascade,
  a uuid references public.profils(id) on delete cascade,
  par uuid not null references public.profils(id) on delete cascade,
  texte text not null, systeme boolean not null default false, efface boolean not null default false,
  quand timestamptz not null default now(), check ((clan is null) <> (a is null)));
create index if not exists messages_clan on public.messages (clan, id);
create index if not exists messages_prive on public.messages (a, par, id);
create index if not exists messages_par on public.messages (par, quand);
create table if not exists public.messages_signales (
  message bigint not null references public.messages(id) on delete cascade,
  par uuid not null references public.profils(id) on delete cascade, primary key (message, par));
create table if not exists public.messages_lus (
  joueur uuid not null references public.profils(id) on delete cascade, canal text not null,
  dernier bigint not null default 0, primary key (joueur, canal));

alter table public.clans enable row level security;
alter table public.clan_membres enable row level security;
alter table public.clan_demandes enable row level security;
alter table public.clan_exclus enable row level security;
alter table public.clan_semaines enable row level security;
alter table public.clan_coffres enable row level security;
alter table public.messages enable row level security;
alter table public.messages_signales enable row level security;
alter table public.messages_lus enable row level security;

create or replace function public.lundi() returns date language sql stable as $$ select date_trunc('week', public.aujourdhui())::date $$;
create or replace function public.niveau_clan(p bigint) returns int language sql immutable as $$ select floor(sqrt(p / 2000.0))::int + 1 $$;
create or replace function public.places_clan(p bigint) returns int language sql immutable as $$ select least(40, 20 + 2 * (public.niveau_clan(p) - 1)) $$;

-- Toute XP gagnée par un membre compte pour son clan.
create or replace function public.points_clan() returns trigger
language plpgsql security definer set search_path = public as $$
declare c bigint; g int := new.xp - old.xp;
begin
  if g <= 0 then return new; end if;
  update clan_membres set points = points + g where joueur = new.id returning clan into c;
  if c is null then return new; end if;
  update clans set points = points + g where id = c;
  insert into clan_semaines(clan, semaine, joueur, points) values (c, lundi(), new.id, g)
    on conflict (clan, semaine, joueur) do update set points = clan_semaines.points + excluded.points;
  return new;
end $$;
drop trigger if exists profils_points_clan on public.profils;
create trigger profils_points_clan after update of xp on public.profils for each row execute function public.points_clan();

-- Quand un membre part (ou supprime son compte) : le chef est remplacé, un clan vide disparaît.
create or replace function public.apres_depart() returns trigger
language plpgsql security definer set search_path = public as $$
declare suivant uuid;
begin
  if not exists (select 1 from clans where id = old.clan) then return old; end if;
  if not exists (select 1 from clan_membres where clan = old.clan) then delete from clans where id = old.clan; return old; end if;
  if old.role = 'chef' then
    select joueur into suivant from clan_membres where clan = old.clan order by (role = 'adjoint') desc, rejoint, joueur limit 1;
    update clan_membres set role = 'chef' where joueur = suivant;
    update clans set chef = suivant where id = old.clan;
  end if;
  return old;
end $$;
drop trigger if exists clan_membres_depart on public.clan_membres;
create trigger clan_membres_depart after delete on public.clan_membres for each row execute function public.apres_depart();

create or replace function public.entrer(p_clan bigint, p_joueur uuid) returns void
language plpgsql security definer set search_path = public as $$
declare c clans%rowtype;
begin
  select * into c from clans where id = p_clan for update;
  if not found then raise exception 'ce clan n’existe plus'; end if;
  if (select count(*) from clan_membres where clan = p_clan) >= places_clan(c.points) then raise exception 'ce clan est complet'; end if;
  if exists (select 1 from clan_membres where joueur = p_joueur) then raise exception 'ce joueur est déjà dans un clan'; end if;
  insert into clan_membres(joueur, clan) values (p_joueur, p_clan);
  delete from clan_demandes where joueur = p_joueur;
  insert into messages(clan, par, texte, systeme) values (p_clan, p_joueur, 'a rejoint le clan', true);
end $$;

create or replace function public.creer_clan(p_nom text, p_sigle text, p_embleme text, p_couleur int, p_description text, p_ouvert boolean) returns void
language plpgsql security definer set search_path = public as $$
declare moi uuid := auth.uid(); n text := regexp_replace(btrim(p_nom), '\s+', ' ', 'g'); s text := upper(btrim(p_sigle)); d text := btrim(coalesce(p_description, '')); c bigint;
begin
  if not exists (select 1 from profils where id = moi) then raise exception 'pseudo requis'; end if;
  if exists (select 1 from suspendus where joueur = moi) then raise exception 'compte suspendu'; end if;
  if exists (select 1 from clan_membres where joueur = moi) then raise exception 'quitte d’abord ton clan'; end if;
  if n !~ '^[[:alnum:] ''’-]{3,24}$' then raise exception 'nom : 3 à 24 lettres ou chiffres'; end if;
  if s !~ '^[A-Z0-9]{2,4}$' then raise exception 'sigle : 2 à 4 lettres ou chiffres, sans accent'; end if;
  if not pseudo_permis(n) or not pseudo_permis(s) or message_propre(d) <> d then raise exception 'ce texte n’est pas autorisé'; end if;
  if length(d) > 140 then raise exception 'description trop longue'; end if;
  if exists (select 1 from clans where lower(nom) = lower(n) or lower(sigle) = lower(s)) then raise exception 'ce nom ou ce sigle est déjà pris'; end if;
  insert into clans(nom, sigle, embleme, couleur, description, ouvert, chef)
    values (n, s, coalesce(p_embleme, 'eclair'), greatest(0, least(7, coalesce(p_couleur, 0))), d, coalesce(p_ouvert, true), moi) returning id into c;
  insert into clan_membres(joueur, clan, role) values (moi, c, 'chef');
  delete from clan_demandes where joueur = moi;
end $$;

-- Rejoint tout de suite un clan ouvert, sinon envoie une demande.
create or replace function public.rejoindre_clan(p_clan bigint) returns text
language plpgsql security definer set search_path = public as $$
declare moi uuid := auth.uid(); o boolean;
begin
  if not exists (select 1 from profils where id = moi) then raise exception 'pseudo requis'; end if;
  if exists (select 1 from suspendus where joueur = moi) then raise exception 'compte suspendu'; end if;
  if exists (select 1 from clan_membres where joueur = moi) then raise exception 'quitte d’abord ton clan'; end if;
  select ouvert into o from clans where id = p_clan;
  if o is null then raise exception 'ce clan n’existe plus'; end if;
  if exists (select 1 from clan_exclus where clan = p_clan and joueur = moi and jusque > now()) then raise exception 'tu as été retiré de ce clan, reviens plus tard'; end if;
  if o then perform entrer(p_clan, moi); return 'membre'; end if;
  if (select count(*) from clan_demandes where joueur = moi) >= 5 then raise exception 'tu as déjà 5 demandes en attente'; end if;
  insert into clan_demandes(clan, joueur) values (p_clan, moi) on conflict do nothing;
  return 'demande';
end $$;

create or replace function public.quitter_clan() returns void
language sql security definer set search_path = public as $$ delete from clan_membres where joueur = auth.uid() $$;

-- Actions du chef et des adjoints : accepter, refuser, exclure, nommer.
create or replace function public.gerer_membre(p_pseudo text, p_action text) returns void
language plpgsql security definer set search_path = public as $$
declare m clan_membres%rowtype; x clan_membres%rowtype; cible uuid := id_de(p_pseudo);
begin
  select * into m from clan_membres where joueur = auth.uid();
  if not found or m.role = 'membre' then raise exception 'réservé au chef et aux adjoints'; end if;
  if p_action in ('accepter', 'refuser') then
    if not exists (select 1 from clan_demandes where clan = m.clan and joueur = cible) then raise exception 'cette demande n’existe plus'; end if;
    if p_action = 'accepter' then perform entrer(m.clan, cible); else delete from clan_demandes where clan = m.clan and joueur = cible; end if;
    return;
  end if;
  select * into x from clan_membres where joueur = cible and clan = m.clan;
  if not found or cible = auth.uid() then raise exception 'ce joueur n’est pas dans ton clan'; end if;
  if x.role = 'chef' or (m.role = 'adjoint' and x.role <> 'membre') then raise exception 'tu ne peux pas faire ça'; end if;
  if p_action = 'exclure' then
    insert into clan_exclus values (m.clan, cible, now() + interval '7 days') on conflict (clan, joueur) do update set jusque = excluded.jusque;
    delete from clan_membres where joueur = cible;
  elsif m.role <> 'chef' then raise exception 'réservé au chef';
  elsif p_action in ('adjoint', 'membre') then update clan_membres set role = p_action where joueur = cible;
  elsif p_action = 'chef' then
    update clan_membres set role = 'adjoint' where joueur = auth.uid();
    update clan_membres set role = 'chef' where joueur = cible;
    update clans set chef = cible where id = m.clan;
  else raise exception 'action inconnue';
  end if;
end $$;

create or replace function public.modifier_clan(p_description text, p_ouvert boolean, p_embleme text, p_couleur int) returns void
language plpgsql security definer set search_path = public as $$
declare c bigint; d text := btrim(coalesce(p_description, ''));
begin
  select clan into c from clan_membres where joueur = auth.uid() and role = 'chef';
  if c is null then raise exception 'réservé au chef'; end if;
  if length(d) > 140 then raise exception 'description trop longue'; end if;
  if message_propre(d) <> d then raise exception 'ce texte n’est pas autorisé'; end if;
  update clans set description = d, ouvert = p_ouvert, embleme = p_embleme, couleur = greatest(0, least(7, p_couleur)) where id = c;
end $$;

-- L'annuaire et le classement des clans.
create or replace function public.clans_liste(p_recherche text default '', p_tri text default 'semaine') returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(x.j order by x.cle desc, x.nom), '[]') from (
    select c.nom, case when p_tri = 'total' then c.points else coalesce(s.p, 0) end as cle,
      jsonb_build_object('id', c.id, 'nom', c.nom, 'sigle', c.sigle, 'embleme', c.embleme, 'couleur', c.couleur, 'description', c.description,
        'ouvert', c.ouvert, 'niveau', niveau_clan(c.points), 'points', c.points, 'semaine', coalesce(s.p, 0),
        'membres', (select count(*) from clan_membres where clan = c.id), 'places', places_clan(c.points),
        'demande', exists (select 1 from clan_demandes d where d.clan = c.id and d.joueur = auth.uid())) as j
    from clans c left join lateral (select sum(points) as p from clan_semaines where clan = c.id and semaine = lundi()) s on true
    where btrim(coalesce(p_recherche, '')) = '' or position(lower(btrim(p_recherche)) in lower(c.nom || ' ' || c.sigle)) > 0
    order by cle desc, c.nom limit 40) x
$$;

-- Tout ce qu'il faut pour la page de mon clan.
create or replace function public.mon_clan() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare m clan_membres%rowtype; c clans%rowtype;
begin
  select * into m from clan_membres where joueur = auth.uid();
  if not found then return null; end if;
  select * into c from clans where id = m.clan;
  return jsonb_build_object('id', c.id, 'nom', c.nom, 'sigle', c.sigle, 'embleme', c.embleme, 'couleur', c.couleur,
    'description', c.description, 'ouvert', c.ouvert, 'role', m.role, 'points', c.points, 'niveau', niveau_clan(c.points), 'places', places_clan(c.points),
    'semaine', (select coalesce(sum(points), 0) from clan_semaines where clan = c.id and semaine = lundi()),
    'moi_semaine', (select coalesce(sum(points), 0) from clan_semaines where clan = c.id and semaine = lundi() and joueur = m.joueur),
    'coffres', (select coalesce(jsonb_agg(palier), '[]') from clan_coffres where joueur = m.joueur and semaine = lundi()),
    'membres', (select jsonb_agg(jsonb_build_object('pseudo', p.pseudo, 'avatar', p.avatar, 'perso', p.perso, 'niveau', niveau(p.xp), 'role', k.role,
        'moi', p.id = m.joueur, 'points', k.points,
        'semaine', coalesce((select points from clan_semaines s where s.clan = c.id and s.semaine = lundi() and s.joueur = p.id), 0),
        'en_ligne', coalesce(p.vu_le > now() - interval '2 minutes', false), 'vu', floor(extract(epoch from now() - p.vu_le))::bigint)
        order by coalesce((select points from clan_semaines s where s.clan = c.id and s.semaine = lundi() and s.joueur = p.id), 0) desc, k.points desc, lower(p.pseudo))
      from clan_membres k join profils p on p.id = k.joueur where k.clan = c.id),
    'demandes', case when m.role = 'membre' then '[]'::jsonb else (select coalesce(jsonb_agg(jsonb_build_object('pseudo', p.pseudo, 'avatar', p.avatar, 'perso', p.perso, 'niveau', niveau(p.xp)) order by d.quand), '[]')
      from clan_demandes d join profils p on p.id = d.joueur where d.clan = c.id) end,
    -- le meilleur score du clan sur chaque jeu
    'records', (select coalesce(jsonb_agg(jsonb_build_object('jeu', r.jeu, 'score', r.score, 'pseudo', r.pseudo, 'mien', r.mien)), '[]') from (
      select distinct on (r.jeu) r.jeu, r.score, p.pseudo, (select score from records where joueur = m.joueur and jeu = r.jeu) as mien
      from records r join clan_membres k on k.joueur = r.joueur and k.clan = c.id join profils p on p.id = r.joueur
      order by r.jeu, r.score desc, r.quand) r));
end $$;

-- Coffre commun de la semaine : paliers atteints ensemble, pour ceux qui ont joué au moins 10 minutes (100 points).
create or replace function public.ouvrir_coffre_clan(p_palier int) returns int
language plpgsql security definer set search_path = public as $$
declare moi uuid := auth.uid(); c bigint; total int; seuil int := (array[2000, 6000, 15000])[p_palier]; gain int := (array[100, 250, 500])[p_palier];
begin
  select clan into c from clan_membres where joueur = moi;
  if c is null or seuil is null then raise exception 'coffre indisponible'; end if;
  select coalesce(sum(points), 0) into total from clan_semaines where clan = c and semaine = lundi();
  if total < seuil then raise exception 'pas encore assez de points'; end if;
  if coalesce((select points from clan_semaines where clan = c and semaine = lundi() and joueur = moi), 0) < 100 then
    raise exception 'joue encore un peu pour ton clan'; end if;
  insert into clan_coffres values (moi, lundi(), p_palier) on conflict do nothing;
  if not found then raise exception 'coffre déjà ouvert'; end if;
  update profils set pieces = pieces + gain where id = moi;
  return gain;
end $$;

-- Messages : les mots grossiers sont masqués, mot par mot.
create or replace function public.message_propre(p text) returns text
language plpgsql stable security definer set search_path = public as $$
declare mot text; net text; sortie text := '';
begin
  foreach mot in array regexp_split_to_array(p, '(?=\s)|(?<=\s)') loop
    net := regexp_replace(translate(lower(mot), 'àâäéèêëîïôöùûüçñ013457@$', 'aaaeeeeiioouuucnoieastas'), '[^a-z]', '', 'g');
    if net <> '' and exists (select 1 from mots_interdits m where m.mot not in ('admin','moderateur','playzo','defizo','digitcraft','support','officiel')
        and (net = m.mot or net = m.mot || 's' or (not m.entier and length(m.mot) >= 5 and position(m.mot in net) = 1))) then
      mot := '***';
    end if;
    sortie := sortie || mot;
  end loop;
  return sortie;
end $$;

create or replace function public.envoyer_message(p_texte text, p_ami text default null) returns void
language plpgsql security definer set search_path = public as $$
declare moi uuid := auth.uid(); c bigint; ami uuid; t text := btrim(regexp_replace(coalesce(p_texte, ''), '\s+', ' ', 'g'));
begin
  if not exists (select 1 from profils where id = moi) then raise exception 'pseudo requis'; end if;
  if exists (select 1 from suspendus where joueur = moi) then raise exception 'compte suspendu'; end if;
  if t = '' then raise exception 'message vide'; end if;
  if length(t) > 300 then raise exception 'message trop long (300 caractères au plus)'; end if;
  if t ~* '(https?:|www\.|[a-z0-9-]+\.(com|fr|net|org|gg|io|me|ly|be|tv)\M)' then raise exception 'les liens ne sont pas autorisés'; end if;
  if (select count(*) from messages where par = moi and not systeme and quand > now() - interval '10 seconds') >= 5 then raise exception 'doucement, attends quelques secondes'; end if;
  if (select count(*) from messages where par = moi and not systeme and quand > now() - interval '1 day') >= 300 then raise exception 'limite de messages atteinte pour aujourd’hui'; end if;
  if p_ami is null then
    select clan into c from clan_membres where joueur = moi;
    if c is null then raise exception 'tu n’es dans aucun clan'; end if;
  else
    ami := id_de(p_ami);
    if ami is null or not sont_amis(moi, ami) then raise exception 'vous n’êtes pas encore amis'; end if;
  end if;
  insert into messages(clan, a, par, texte) values (c, ami, moi, message_propre(t));
  delete from messages where quand < now() - interval '30 days';
end $$;

-- Les 60 derniers messages d'une discussion (ou ceux arrivés depuis), et les marque comme lus.
create or replace function public.lire_messages(p_ami text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare moi uuid := auth.uid(); c bigint; ami uuid; j jsonb; canal_ text; chef_ boolean := false; dernier_ bigint;
begin
  if p_ami is null then
    select clan, role <> 'membre' into c, chef_ from clan_membres where joueur = moi;
    if c is null then return '[]'; end if;
    canal_ := 'clan';
  else
    ami := id_de(p_ami);
    if ami is null or not sont_amis(moi, ami) then raise exception 'vous n’êtes pas encore amis'; end if;
    canal_ := 'a:' || ami;
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'pseudo', p.pseudo, 'avatar', p.avatar, 'perso', p.perso, 'moi', x.par = moi,
      'texte', case when x.efface then null else x.texte end, 'systeme', x.systeme, 'quand', x.quand,
      'effacable', not x.efface and not x.systeme and (x.par = moi or chef_)) order by x.id), '[]'), max(x.id)
    into j, dernier_
  from (select * from messages m where (c is not null and m.clan = c) or (ami is not null and ((m.par = moi and m.a = ami) or (m.par = ami and m.a = moi)))
        order by m.id desc limit 60) x join profils p on p.id = x.par;
  if dernier_ is not null then
    insert into messages_lus values (moi, canal_, dernier_) on conflict (joueur, canal) do update set dernier = greatest(messages_lus.dernier, excluded.dernier);
  end if;
  return j;
end $$;

create or replace function public.effacer_message(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  update messages m set efface = true where m.id = p_id and not m.systeme and (m.par = auth.uid()
    or exists (select 1 from clan_membres k where k.joueur = auth.uid() and k.clan = m.clan and k.role <> 'membre'));
  if not found then raise exception 'tu ne peux pas effacer ce message'; end if;
end $$;

-- Trois signalements différents masquent le message.
create or replace function public.signaler_message(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
declare moi uuid := auth.uid();
begin
  if not exists (select 1 from messages m where m.id = p_id and m.par <> moi and not m.systeme and (m.a = moi
      or exists (select 1 from clan_membres k where k.joueur = moi and k.clan = m.clan))) then raise exception 'message introuvable'; end if;
  insert into messages_signales values (p_id, moi) on conflict do nothing;
  if (select count(*) from messages_signales where message = p_id) >= 3 then update messages set efface = true where id = p_id; end if;
end $$;

create or replace function public.non_lus() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'clan', (select count(*) from messages m join clan_membres k on k.clan = m.clan and k.joueur = auth.uid()
             where m.par <> auth.uid() and not m.systeme and not m.efface and m.quand > k.rejoint
               and m.id > coalesce((select dernier from messages_lus where joueur = auth.uid() and canal = 'clan'), 0)),
    'demandes', (select count(*) from clan_demandes d join clan_membres k on k.clan = d.clan and k.joueur = auth.uid() and k.role <> 'membre'),
    'amis', (select coalesce(jsonb_object_agg(x.pseudo, x.n), '{}') from (
      select p.pseudo, count(*) as n from messages m join profils p on p.id = m.par
      where m.a = auth.uid() and not m.efface and sont_amis(auth.uid(), m.par)
        and m.id > coalesce((select dernier from messages_lus where joueur = auth.uid() and canal = 'a:' || m.par), 0)
      group by p.pseudo) x))
$$;

-- Pour toi seulement (SQL Editor) : select * from messages_a_moderer;
create or replace view public.messages_a_moderer with (security_invoker = true) as
  select m.id, p.pseudo, m.texte, m.quand, count(s.par) as signalements, m.efface
  from messages_signales s join messages m on m.id = s.message join profils p on p.id = m.par
  group by m.id, p.pseudo, m.texte, m.quand, m.efface order by 5 desc, 4 desc;
revoke all on public.messages_a_moderer from anon, authenticated;

revoke execute on function public.points_clan(), public.apres_depart(), public.entrer(bigint,uuid), public.message_propre(text),
  public.creer_clan(text,text,text,int,text,boolean), public.rejoindre_clan(bigint), public.quitter_clan(), public.gerer_membre(text,text),
  public.modifier_clan(text,boolean,text,int), public.clans_liste(text,text), public.mon_clan(), public.ouvrir_coffre_clan(int),
  public.envoyer_message(text,text), public.lire_messages(text), public.effacer_message(bigint), public.signaler_message(bigint), public.non_lus()
  from public, anon, authenticated;
grant execute on function public.creer_clan(text,text,text,int,text,boolean), public.rejoindre_clan(bigint), public.quitter_clan(), public.gerer_membre(text,text),
  public.modifier_clan(text,boolean,text,int), public.clans_liste(text,text), public.mon_clan(), public.ouvrir_coffre_clan(int),
  public.envoyer_message(text,text), public.lire_messages(text), public.effacer_message(bigint), public.signaler_message(bigint), public.non_lus()
  to authenticated;
commit;
