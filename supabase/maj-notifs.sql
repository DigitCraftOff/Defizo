-- Défizo, mise à jour : récompenses de clan et notifications. À passer après maj-batailles.sql. Peut être relancé.
begin;

/* ---------- Récompenses de clan ---------- */
insert into public.objets values
 ('t_equipe','titre','Esprit d’équipe',0,1,'Esprit d’équipe',-2), ('d_blason','cadre','Cadre des blasons',0,1,'blason',-2),
 ('o_banniere','objet','Bannière de clan',0,1,'banniere',-2), ('t_guerrier','titre','Guerrier',0,1,'Guerrier',-2),
 ('d_bataille','cadre','Cadre de bataille',0,1,'bataille',-2), ('t_conquerant','titre','Conquérant',0,1,'Conquérant',-2)
on conflict (id) do nothing;

create or replace function public.victoires_clan(p_clan bigint) returns int
language sql stable security definer set search_path = public as $$
  select count(*)::int from batailles t where (t.a = p_clan or t.b = p_clan) and t.fin <= now()
    and ecart_bataille(t.id, p_clan, case when t.a = p_clan then t.b else t.a end) > 0
$$;
-- Les batailles gagnées auxquelles j'ai vraiment joué.
create or replace function public.mes_victoires(p uuid) returns int
language sql stable security definer set search_path = public as $$
  select count(*)::int from batailles t
  join lateral (select clan from bataille_scores where bataille = t.id and joueur = p limit 1) s on true
  where t.fin <= now() and ecart_bataille(t.id, s.clan, case when t.a = s.clan then t.b else t.a end) > 0
$$;
create or replace function public.victoires_clans() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(id, v), '{}') from (select c.id, victoires_clan(c.id) as v from clans c) x where v > 0
$$;

create or replace function public.recompenses_clan() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare m clan_membres%rowtype; n int; mv int;
begin
  select * into m from clan_membres where joueur = auth.uid();
  if not found then return null; end if;
  select niveau_clan(points) into n from clans where id = m.clan;
  mv := mes_victoires(m.joueur);
  return jsonb_build_object('niveau', n, 'mes_points', m.points, 'mes_victoires', mv, 'victoires_clan', victoires_clan(m.clan),
    'liste', (select jsonb_agg(jsonb_build_object('id', l.id, 'nom', o.nom, 'type', o.type, 'niveau', l.niveau, 'victoires', l.victoires,
        'pris', exists (select 1 from possessions where joueur = m.joueur and objet = l.id),
        'ok', case when l.niveau > 0 then n >= l.niveau and m.points >= 500 else mv >= l.victoires end) order by l.ordre)
      from (values (1,'t_equipe',2,0), (2,'d_blason',3,0), (3,'o_banniere',5,0), (4,'t_guerrier',0,1), (5,'d_bataille',0,5), (6,'t_conquerant',0,15)) l(ordre, id, niveau, victoires)
      join objets o on o.id = l.id));
end $$;

create or replace function public.reclamer_recompense_clan(p_objet text) returns void
language plpgsql security definer set search_path = public as $$
declare x jsonb;
begin
  select e into x from jsonb_array_elements(recompenses_clan()->'liste') e where e->>'id' = p_objet;
  if x is null or not (x->>'ok')::boolean then raise exception 'récompense pas encore débloquée'; end if;
  insert into possessions values (auth.uid(), p_objet) on conflict do nothing;
end $$;

-- Certains emblèmes se débloquent avec le niveau du clan.
create or replace function public.embleme_permis() returns trigger
language plpgsql security definer set search_path = public as $$
declare besoin int := case new.embleme when 'amis' then 2 when 'sac' then 3 when 'blason' then 4 else 1 end;
begin
  if new.embleme not in ('eclair','coupe','coeur','jeton','cible','cadeau','jeux','cartes','amis','sac','blason') then raise exception 'emblème inconnu'; end if;
  if niveau_clan(new.points) < besoin then raise exception 'emblème débloqué au niveau %', besoin; end if;
  return new;
end $$;
drop trigger if exists clans_embleme on public.clans;
create trigger clans_embleme before insert or update of embleme on public.clans for each row execute function public.embleme_permis();

/* ---------- Notifications ---------- */
create table if not exists public.notifications (
  id bigint generated always as identity primary key,
  joueur uuid not null references public.profils(id) on delete cascade,
  genre text not null, titre text not null, texte text not null default '', lien text not null default 'index.html',
  cle text not null, nombre int not null default 1, lue boolean not null default false, quand timestamptz not null default now(),
  unique (joueur, cle));
create index if not exists notifications_joueur on public.notifications (joueur, quand desc);
-- Genres que le joueur ne veut pas recevoir : amis, messages, clan, batailles, records.
create table if not exists public.notif_refus (
  joueur uuid not null references public.profils(id) on delete cascade, genre text not null, primary key (joueur, genre));
create table if not exists public.abonnements_push (
  endpoint text primary key, joueur uuid not null references public.profils(id) on delete cascade,
  p256dh text not null, auth text not null, cree timestamptz not null default now());
alter table public.notifications enable row level security;
alter table public.notif_refus enable row level security;
alter table public.abonnements_push enable row level security;

-- Une seule notification par sujet (cle) : un nouvel événement la remet en haut.
create or replace function public.notifier(p uuid, p_genre text, p_cle text, p_titre text, p_texte text, p_lien text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p is null or exists (select 1 from notif_refus where joueur = p and genre = p_genre) then return; end if;
  insert into notifications(joueur, genre, cle, titre, texte, lien) values (p, p_genre, p_cle, p_titre, p_texte, p_lien)
  on conflict (joueur, cle) do update set titre = excluded.titre, texte = excluded.texte, lien = excluded.lien,
    nombre = case when notifications.lue then 1 else notifications.nombre + 1 end, lue = false, quand = now();
  delete from notifications where joueur = p and quand < now() - interval '30 days';
end $$;
create or replace function public.pseudo_de(p uuid) returns text language sql stable security definer set search_path = public as $$ select pseudo from profils where id = p $$;

create or replace function public.n_ami() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from amis where joueur = new.ami and ami = new.joueur) then
    perform notifier(new.ami, 'amis', 'ami:' || new.joueur, pseudo_de(new.joueur) || ' est maintenant ton ami', '', 'amis.html');
  else
    perform notifier(new.ami, 'amis', 'ami:' || new.joueur, 'Demande d’ami', pseudo_de(new.joueur) || ' veut être ton ami.', 'amis.html');
  end if;
  return new;
end $$;
drop trigger if exists notif_ami on public.amis;
create trigger notif_ami after insert on public.amis for each row execute function public.n_ami();

create or replace function public.n_invitation() returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform notifier(new.pour, 'amis', 'invit:' || new.de, pseudo_de(new.de) || ' t’invite à jouer', 'La partie t’attend.',
    case when new.jeu in ('glow','gloup','gouache') then 'jouer.html?j=' || new.jeu || '&salon=' || new.code else 'duel.html?j=' || new.jeu || '&code=' || new.code end);
  return new;
end $$;
drop trigger if exists notif_invitation on public.invitations;
create trigger notif_invitation after insert or update on public.invitations for each row execute function public.n_invitation();

create or replace function public.n_message() returns trigger language plpgsql security definer set search_path = public as $$
declare de text := pseudo_de(new.par); c clans%rowtype; k record;
begin
  if new.systeme then return new; end if;
  if new.a is not null then
    perform notifier(new.a, 'messages', 'msg:' || new.par, 'Message de ' || de, left(new.texte, 90), 'amis.html?msg=' || de);
  else
    select * into c from clans where id = new.clan;
    for k in select joueur from clan_membres where clan = new.clan and joueur <> new.par loop
      perform notifier(k.joueur, 'messages', 'msgclan', 'Discussion de ' || c.nom, de || ' : ' || left(new.texte, 80), 'clan.html');
    end loop;
  end if;
  return new;
end $$;
drop trigger if exists notif_message on public.messages;
create trigger notif_message after insert on public.messages for each row execute function public.n_message();

create or replace function public.n_demande_clan() returns trigger language plpgsql security definer set search_path = public as $$
declare k record;
begin
  for k in select joueur from clan_membres where clan = new.clan and role <> 'membre' loop
    perform notifier(k.joueur, 'clan', 'demande:' || new.joueur, 'Demande pour le clan', pseudo_de(new.joueur) || ' veut vous rejoindre.', 'clan.html#membres');
  end loop;
  return new;
end $$;
drop trigger if exists notif_demande_clan on public.clan_demandes;
create trigger notif_demande_clan after insert on public.clan_demandes for each row execute function public.n_demande_clan();

create or replace function public.n_membre() returns trigger language plpgsql security definer set search_path = public as $$
declare c clans%rowtype;
begin
  select * into c from clans where id = new.clan;
  if new.joueur is distinct from auth.uid() then
    perform notifier(new.joueur, 'clan', 'entree', 'Bienvenue chez ' || c.nom, 'Ta demande a été acceptée.', 'clan.html');
  elsif new.role <> 'chef' then
    perform notifier(c.chef, 'clan', 'arrivee:' || new.joueur, 'Nouveau membre', pseudo_de(new.joueur) || ' a rejoint ' || c.nom || '.', 'clan.html#membres');
  end if;
  return new;
end $$;
drop trigger if exists notif_membre on public.clan_membres;
create trigger notif_membre after insert on public.clan_membres for each row execute function public.n_membre();

create or replace function public.n_bataille() returns trigger language plpgsql security definer set search_path = public as $$
declare ca text; cb text; k record;
begin
  select nom into ca from clans where id = new.a; select nom into cb from clans where id = new.b;
  if tg_op = 'INSERT' then
    for k in select joueur from clan_membres where clan = new.b and role <> 'membre' loop
      perform notifier(k.joueur, 'batailles', 'bataille:' || new.id, 'Défi de clan', ca || ' vous défie. Répondez sous 48 heures.', 'clan.html#bataille');
    end loop;
  elsif old.debut is null and new.debut is not null then
    for k in select joueur, clan from clan_membres where clan in (new.a, new.b) loop
      perform notifier(k.joueur, 'batailles', 'bataille:' || new.id, 'La bataille commence', 'Contre ' || case when k.clan = new.a then cb else ca end || ' : 48 heures, 3 manches.', 'clan.html#bataille');
    end loop;
  end if;
  return new;
end $$;
drop trigger if exists notif_bataille on public.batailles;
create trigger notif_bataille after insert or update on public.batailles for each row execute function public.n_bataille();

-- Un ami vient de passer devant toi.
create or replace function public.n_record() returns trigger language plpgsql security definer set search_path = public as $$
declare avant bigint := case when tg_op = 'UPDATE' then old.score else 0 end; k record;
begin
  if new.score <= avant then return new; end if;
  for k in select r.joueur from records r where r.jeu = new.jeu and r.joueur <> new.joueur and r.score < new.score and r.score >= avant and sont_amis(r.joueur, new.joueur) loop
    perform notifier(k.joueur, 'records', 'record:' || new.jeu, pseudo_de(new.joueur) || ' t’a dépassé', 'Nouveau score à battre : ' || new.score || '.', 'jouer.html?j=' || new.jeu);
  end loop;
  return new;
end $$;
drop trigger if exists notif_record on public.records;
create trigger notif_record after insert or update of score on public.records for each row execute function public.n_record();

-- Le coffre de la semaine vient d'atteindre un palier.
create or replace function public.n_coffre() returns trigger language plpgsql security definer set search_path = public as $$
declare total int; avant int; seuil int; k record;
begin
  select coalesce(sum(points), 0) into total from clan_semaines where clan = new.clan and semaine = new.semaine;
  avant := total - new.points + case when tg_op = 'UPDATE' then old.points else 0 end;
  foreach seuil in array array[2000, 6000, 15000] loop
    if avant < seuil and total >= seuil then
      for k in select joueur from clan_membres where clan = new.clan loop
        perform notifier(k.joueur, 'clan', 'coffre:' || new.semaine || ':' || seuil, 'Coffre de clan débloqué', 'Vous avez atteint ' || seuil || ' points cette semaine.', 'clan.html#objectif');
      end loop;
    end if;
  end loop;
  return new;
end $$;
drop trigger if exists notif_coffre on public.clan_semaines;
create trigger notif_coffre after insert or update on public.clan_semaines for each row execute function public.n_coffre();

create or replace function public.n_parrain() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.valide is null and new.valide is not null then
    perform notifier(new.parrain, 'amis', 'filleul:' || new.filleul, 'Parrainage validé', pseudo_de(new.filleul) || ' a joué 10 minutes : +300 jetons.', 'amis.html#parrainage');
  end if;
  return new;
end $$;
drop trigger if exists notif_parrain on public.parrainages;
create trigger notif_parrain after update on public.parrainages for each row execute function public.n_parrain();

-- La liste. Les batailles finies depuis peu y sont ajoutées à la lecture (aucune tâche planifiée).
create or replace function public.mes_notifications() returns jsonb
language plpgsql security definer set search_path = public as $$
declare moi uuid := auth.uid(); k record;
begin
  if not exists (select 1 from profils where id = moi) then return null; end if;
  for k in select t.id from batailles t where t.fin <= now() and t.fin > now() - interval '7 days'
      and exists (select 1 from bataille_scores where bataille = t.id and joueur = moi)
      and not exists (select 1 from notifications where joueur = moi and cle = 'fin:' || t.id) loop
    perform notifier(moi, 'batailles', 'fin:' || k.id, 'Bataille terminée', 'Découvre le résultat et prends ta récompense.', 'clan.html#bataille');
  end loop;
  return jsonb_build_object('refus', (select coalesce(jsonb_agg(genre), '[]') from notif_refus where joueur = moi),
    'liste', (select coalesce(jsonb_agg(to_jsonb(x) order by x.quand desc), '[]') from (
      select id, genre, titre, texte, lien, nombre, lue, quand from notifications where joueur = moi order by quand desc limit 40) x));
end $$;
create or replace function public.notifs_non_lues() returns int
language sql stable security definer set search_path = public as $$ select count(*)::int from notifications where joueur = auth.uid() and not lue $$;
create or replace function public.lire_notifications(p_id bigint default null) returns void
language sql security definer set search_path = public as $$ update notifications set lue = true where joueur = auth.uid() and not lue and (p_id is null or id = p_id) $$;
create or replace function public.regler_notification(p_genre text, p_oui boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_genre not in ('amis','messages','clan','batailles','records') then raise exception 'genre inconnu'; end if;
  if p_oui then delete from notif_refus where joueur = auth.uid() and genre = p_genre;
  else insert into notif_refus values (auth.uid(), p_genre) on conflict do nothing; end if;
end $$;

-- Appareils abonnés aux notifications du téléphone. Seuls les services d'envoi connus sont acceptés.
create or replace function public.abonner_push(p_endpoint text, p_p256dh text, p_auth text) returns void
language plpgsql security definer set search_path = public as $$
declare moi uuid := auth.uid();
begin
  if not exists (select 1 from profils where id = moi) then raise exception 'pseudo requis'; end if;
  if p_endpoint !~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)/' or length(p_endpoint) > 1000
    or length(p_p256dh) > 200 or length(p_auth) > 100 then raise exception 'appareil non pris en charge'; end if;
  insert into abonnements_push values (p_endpoint, moi, p_p256dh, p_auth) on conflict (endpoint) do update set joueur = moi, p256dh = excluded.p256dh, auth = excluded.auth;
  delete from abonnements_push where joueur = moi and endpoint not in (select endpoint from abonnements_push where joueur = moi order by cree desc limit 5);
end $$;
create or replace function public.desabonner_push(p_endpoint text) returns void
language sql security definer set search_path = public as $$ delete from abonnements_push where endpoint = p_endpoint and joueur = auth.uid() $$;

revoke execute on function public.victoires_clan(bigint), public.mes_victoires(uuid), public.victoires_clans(), public.recompenses_clan(), public.reclamer_recompense_clan(text),
  public.embleme_permis(), public.notifier(uuid,text,text,text,text,text), public.pseudo_de(uuid), public.n_ami(), public.n_invitation(), public.n_message(),
  public.n_demande_clan(), public.n_membre(), public.n_bataille(), public.n_record(), public.n_coffre(), public.n_parrain(),
  public.mes_notifications(), public.notifs_non_lues(), public.lire_notifications(bigint), public.regler_notification(text,boolean),
  public.abonner_push(text,text,text), public.desabonner_push(text) from public, anon, authenticated;
grant execute on function public.victoires_clans(), public.recompenses_clan(), public.reclamer_recompense_clan(text), public.mes_notifications(),
  public.notifs_non_lues(), public.lire_notifications(bigint), public.regler_notification(text,boolean), public.abonner_push(text,text,text), public.desabonner_push(text) to authenticated;
grant select, delete on public.abonnements_push to service_role;
commit;
