-- Défizo : bloquer un joueur, signaler un problème, écran de modération et statistiques.
-- À passer après maj-rangs.sql. Peut être relancé.
begin;
create table if not exists public.blocages (
  joueur uuid not null references public.profils(id) on delete cascade,
  bloque uuid not null references public.profils(id) on delete cascade,
  quand timestamptz not null default now(), primary key (joueur, bloque));
create table if not exists public.problemes (
  id bigint generated always as identity primary key,
  joueur uuid references public.profils(id) on delete set null,
  texte text not null, page text not null default '', appareil text not null default '',
  quand timestamptz not null default now(), traite boolean not null default false);
create table if not exists public.admins (joueur uuid primary key references public.profils(id) on delete cascade);
alter table public.blocages enable row level security;
alter table public.problemes enable row level security;
alter table public.admins enable row level security;
-- L'administrateur : le compte dont le pseudo est kiyataa au moment où ce script passe.
insert into public.admins select id from public.profils where lower(pseudo) = 'kiyataa' on conflict do nothing;

-- ---------- Blocage ----------
create or replace function public.blocage_entre(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from blocages where (joueur = a and bloque = b) or (joueur = b and bloque = a))
$$;
create or replace function public.bloquer(p_pseudo text) returns void
language plpgsql security definer set search_path = public as $$
declare moi uuid := auth.uid(); c uuid := id_de(p_pseudo);
begin
  if not exists (select 1 from profils where id = moi) then raise exception 'pseudo requis'; end if;
  if c is null then raise exception 'aucun joueur ne porte ce pseudo'; end if;
  if c = moi then raise exception 'c’est toi'; end if;
  if (select count(*) from blocages where joueur = moi) >= 200 then raise exception 'liste de blocage pleine'; end if;
  insert into blocages(joueur, bloque) values (moi, c) on conflict do nothing;
  delete from amis where (joueur = moi and ami = c) or (joueur = c and ami = moi);
  delete from invitations where (de = moi and pour = c) or (de = c and pour = moi);
  delete from clan_invitations where (joueur = moi and de = c) or (joueur = c and de = moi);
end $$;
create or replace function public.debloquer(p_pseudo text) returns void
language sql security definer set search_path = public as $$
  delete from blocages where joueur = auth.uid() and bloque = id_de(p_pseudo)
$$;
create or replace function public.mes_blocages() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(p.pseudo order by lower(p.pseudo)), '[]') from blocages b join profils p on p.id = b.bloque where b.joueur = auth.uid()
$$;

create or replace function public.refus_ami() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if blocage_entre(new.joueur, new.ami) then raise exception 'impossible avec ce joueur'; end if;
  return new;
end $$;
drop trigger if exists amis_blocage on public.amis;
create trigger amis_blocage before insert on public.amis for each row execute function public.refus_ami();
create or replace function public.refus_invitation_clan() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if blocage_entre(new.joueur, new.de) then return null; end if;
  return new;
end $$;
drop trigger if exists invitation_blocage on public.clan_invitations;
create trigger invitation_blocage before insert on public.clan_invitations for each row execute function public.refus_invitation_clan();

-- ---------- Signaler un problème ----------
create or replace function public.signaler_probleme(p_texte text, p_page text default '', p_appareil text default '') returns void
language plpgsql security definer set search_path = public as $$
declare moi uuid := auth.uid(); t text := btrim(coalesce(p_texte, '')); a uuid;
begin
  if not exists (select 1 from profils where id = moi) then raise exception 'pseudo requis'; end if;
  if length(t) < 10 then raise exception 'décris le problème en quelques mots'; end if;
  if length(t) > 1000 then raise exception 'message trop long (1000 caractères au plus)'; end if;
  if (select count(*) from problemes where joueur = moi and quand > now() - interval '1 day') >= 5 then raise exception 'merci, assez de signalements pour aujourd’hui'; end if;
  insert into problemes(joueur, texte, page, appareil) values (moi, t, left(coalesce(p_page, ''), 80), left(coalesce(p_appareil, ''), 200));
  for a in select joueur from admins loop
    perform notifier(a, 'moderation', 'probleme', 'Problème signalé', left(t, 120), 'moderation.html');
  end loop;
end $$;

-- ---------- Modération ----------
create or replace function public.est_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where joueur = auth.uid())
$$;
create or replace function public.moderation() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not est_admin() then raise exception 'réservé à la modération'; end if;
  return jsonb_build_object(
    'problemes', (select coalesce(jsonb_agg(x), '[]') from (select r.id, p.pseudo, r.texte, r.page, r.appareil, r.quand
        from problemes r left join profils p on p.id = r.joueur where not r.traite order by r.quand desc limit 50) x),
    'messages', (select coalesce(jsonb_agg(x), '[]') from (select m.id, p.pseudo, m.texte, m.quand, m.efface, count(s.par) as signalements
        from messages_signales s join messages m on m.id = s.message join profils p on p.id = m.par
        group by m.id, p.pseudo order by count(s.par) desc, m.quand desc limit 50) x),
    'pseudos', (select coalesce(jsonb_agg(x), '[]') from (select p.pseudo, count(*) as signalements
        from signalements s join profils p on p.id = s.vise group by p.pseudo order by 2 desc limit 50) x),
    'scores', (select coalesce(jsonb_agg(x), '[]') from (select p.pseudo, s.jeu, s.source, s.score, s.secondes
        from scores_suspects s join profils p on p.id = s.joueur order by s.quand desc limit 50) x),
    'suspendus', (select coalesce(jsonb_agg(p.pseudo order by lower(p.pseudo)), '[]') from suspendus s join profils p on p.id = s.joueur));
end $$;

create or replace function public.moderer(p_type text, p_action text, p_id bigint default null, p_pseudo text default null, p_jeu text default null) returns void
language plpgsql security definer set search_path = public as $$
declare c uuid := id_de(p_pseudo);
begin
  if not est_admin() then raise exception 'réservé à la modération'; end if;
  if p_type = 'probleme' and p_action = 'traiter' then update problemes set traite = true where id = p_id;
  elsif p_type = 'message' and p_action in ('effacer', 'garder') then
    update messages set efface = (p_action = 'effacer') where id = p_id;
    delete from messages_signales where message = p_id;
  elsif p_type = 'pseudo' and p_action = 'renommer' then perform renommer_joueur(p_pseudo);
  elsif p_type = 'pseudo' and p_action = 'garder' then delete from signalements where vise = c;
  elsif p_type = 'score' and p_action = 'valider' then perform valider_score(p_pseudo, p_jeu);
  elsif p_type = 'score' and p_action = 'refuser' then perform refuser_score(p_pseudo, p_jeu);
  elsif p_type = 'joueur' and p_action = 'suspendre' then
    if exists (select 1 from admins where joueur = c) then raise exception 'un modérateur ne peut pas être suspendu'; end if;
    perform suspendre_joueur(p_pseudo);
  elsif p_type = 'joueur' and p_action = 'reintegrer' then perform reintegrer_joueur(p_pseudo);
  else raise exception 'action inconnue';
  end if;
end $$;

-- ---------- Statistiques (joueurs connectés seulement, d'après ce que le site enregistre déjà) ----------
create or replace function public.statistiques() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare j date := aujourdhui();
begin
  if not est_admin() then raise exception 'réservé à la modération'; end if;
  return jsonb_build_object(
    'inscrits', (select count(*) from profils),
    'nouveaux', (select count(*) from profils where cree > now() - interval '7 days'),
    'actifs_jour', (select count(distinct joueur) from activite where jour = j),
    'actifs_semaine', (select count(distinct joueur) from activite where jour > j - 7),
    'actifs_mois', (select count(distinct joueur) from activite where jour > j - 30),
    'fideles', (select count(*) from (select joueur from activite where jour > j - 30 group by joueur having count(distinct jour) >= 2) x),
    'minutes_semaine', (select coalesce(sum(secondes), 0) / 60 from activite where jour > j - 7),
    'jours', (select jsonb_agg(jsonb_build_object('jour', d::date, 'joueurs', (select count(distinct joueur) from activite a where a.jour = d::date)) order by d)
              from generate_series(j - 13, j, interval '1 day') d),
    'jeux', (select coalesce(jsonb_agg(x), '[]') from (select jeu, count(distinct joueur) as joueurs, sum(secondes) / 60 as minutes
        from activite where jour > j - 7 group by jeu order by sum(secondes) desc limit 10) x));
end $$;

revoke execute on function public.blocage_entre(uuid,uuid), public.bloquer(text), public.debloquer(text), public.mes_blocages(), public.refus_ami(),
  public.refus_invitation_clan(), public.signaler_probleme(text,text,text), public.est_admin(), public.moderation(),
  public.moderer(text,text,bigint,text,text), public.statistiques() from public, anon, authenticated;
grant execute on function public.bloquer(text), public.debloquer(text), public.mes_blocages(), public.signaler_probleme(text,text,text),
  public.est_admin(), public.moderation(), public.moderer(text,text,bigint,text,text), public.statistiques() to authenticated;
commit;
