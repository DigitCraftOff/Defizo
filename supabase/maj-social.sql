-- Défizo, mise à jour : amis (en ligne, fiche, invitations) et anti-triche.
-- À passer après maj-accueil.sql. Peut être relancé sans risque.
begin;

-- ---------- Amis ----------
-- Présence, fiche et invitations ne sont visibles qu'entre amis des deux côtés.
alter table public.profils add column if not exists vu_le timestamptz;
create table if not exists public.invitations (
  de uuid not null references public.profils(id) on delete cascade,
  pour uuid not null references public.profils(id) on delete cascade,
  jeu text not null, code text not null, cree timestamptz not null default now(),
  primary key (de, pour));
alter table public.invitations enable row level security;

create or replace function public.sont_amis(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from amis where joueur = a and ami = b) and exists (select 1 from amis where joueur = b and ami = a)
$$;
create or replace function public.id_de(p_pseudo text) returns uuid
language sql stable security definer set search_path = public as $$
  select id from profils where lower(pseudo) = lower(btrim(p_pseudo))
$$;
create or replace function public.mes_amis() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(x.j order by x.ordre, x.nom), '[]') from (
    select lower(p.pseudo) as nom,
      case when not m.mutuel then 2 when p.vu_le > now() - interval '2 minutes' then 0 else 1 end as ordre,
      jsonb_build_object('pseudo', p.pseudo, 'avatar', p.avatar, 'perso', p.perso, 'niveau', niveau(p.xp), 'titre', p.titre,
        'mutuel', m.mutuel,
        'en_ligne', m.mutuel and coalesce(p.vu_le > now() - interval '2 minutes', false),
        'vu', case when m.mutuel then floor(extract(epoch from now() - p.vu_le))::bigint end) as j
    from amis a join profils p on p.id = a.ami
    cross join lateral (select exists (select 1 from amis r where r.joueur = a.ami and r.ami = a.joueur) as mutuel) m
    where a.joueur = auth.uid()) x
$$;
create or replace function public.demandes_amis() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('pseudo', p.pseudo, 'avatar', p.avatar, 'perso', p.perso, 'niveau', niveau(p.xp)) order by lower(p.pseudo)), '[]')
  from amis a join profils p on p.id = a.joueur
  where a.ami = auth.uid() and not exists (select 1 from amis r where r.joueur = auth.uid() and r.ami = a.joueur)
$$;
create or replace function public.refuser_ami(p_pseudo text) returns void
language sql security definer set search_path = public as $$
  delete from amis where ami = auth.uid() and joueur = id_de(p_pseudo)
$$;
-- Retirer un ami coupe le lien dans les deux sens.
create or replace function public.retirer_ami(p_pseudo text) returns void
language sql security definer set search_path = public as $$
  delete from amis where (joueur = auth.uid() and ami = id_de(p_pseudo)) or (ami = auth.uid() and joueur = id_de(p_pseudo));
  delete from invitations where (de = auth.uid() and pour = id_de(p_pseudo)) or (pour = auth.uid() and de = id_de(p_pseudo));
$$;
-- Appelée toutes les 30 secondes : « je suis là », et ce qui m'attend.
create or replace function public.presence() returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  update profils set vu_le = now() where id = auth.uid();
  if not found then return null; end if;
  delete from invitations where cree < now() - interval '3 minutes';
  return jsonb_build_object(
    'invitations', (select coalesce(jsonb_agg(jsonb_build_object('pseudo', p.pseudo, 'jeu', i.jeu, 'code', i.code) order by i.cree desc), '[]')
      from invitations i join profils p on p.id = i.de where i.pour = auth.uid()),
    'demandes', jsonb_array_length(demandes_amis()));
end $$;
create or replace function public.inviter(p_pseudo text, p_jeu text, p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare a uuid := id_de(p_pseudo);
begin
  if a is null or not sont_amis(auth.uid(), a) then raise exception 'vous n’êtes pas encore amis'; end if;
  if p_jeu not in ('morpion','alignes','dames','glow','gloup','gouache') or p_code !~ '^[A-Z0-9]{5}$' then raise exception 'invitation impossible'; end if;
  insert into invitations values (auth.uid(), a, p_jeu, p_code, now())
  on conflict (de, pour) do update set jeu = excluded.jeu, code = excluded.code, cree = now();
end $$;
create or replace function public.effacer_invitation(p_pseudo text) returns void
language sql security definer set search_path = public as $$
  delete from invitations where pour = auth.uid() and de = id_de(p_pseudo)
$$;
create or replace function public.profil_ami(p_pseudo text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare p profils%rowtype;
begin
  select * into p from profils where id = id_de(p_pseudo);
  if not found or not sont_amis(auth.uid(), p.id) then raise exception 'vous n’êtes pas encore amis'; end if;
  return jsonb_build_object('pseudo', p.pseudo, 'avatar', p.avatar, 'perso', p.perso, 'couleur', p.couleur, 'titre', p.titre,
    'cadre', p.cadre, 'fond', p.fond, 'niveau', niveau(p.xp), 'depuis', p.cree,
    'en_ligne', coalesce(p.vu_le > now() - interval '2 minutes', false), 'vu', floor(extract(epoch from now() - p.vu_le))::bigint,
    'secondes', (select coalesce(sum(secondes), 0) from activite where joueur = p.id),
    'jeux', (select count(distinct jeu) from activite where joueur = p.id and secondes >= 60),
    'records', (select coalesce(jsonb_agg(jsonb_build_object('jeu', r.jeu, 'score', r.score) order by r.quand desc), '[]') from records r where r.joueur = p.id),
    'mes_records', (select coalesce(jsonb_object_agg(r.jeu, r.score), '{}') from records r where r.joueur = auth.uid()));
end $$;

-- ---------- Anti-triche ----------
-- Un record doit être possible avec le temps réellement joué (compté par le serveur) :
-- score <= base + par_seconde x secondes. Sinon il attend ta décision et n'apparaît nulle part.
create table if not exists public.regles_jeux (jeu text primary key, base numeric not null, par_seconde numeric not null);
insert into public.regles_jeux values
  ('belote',1,0.034),('tarot',1,0.034),('rami',1,0.034),('president',1,0.05),('dames',1,0.034),('alignes',2,0.1),('morpion',3,0.15),
  ('petitbac',1,0.034),('chromo',1,0.05),('escalier',1,0.034),('plusbas',1,0.034),('troistours',1,0.034),('letroquet',1,0.034),('grandgalop',1,0.034),
  ('envol',3,0.1),('sirops',3,0.1),('deneige',3,0.1),
  ('zephyr',15,1.5),('verger',6,0.1),('coincoin',40,5),('enretard',300,50),('gouache',100,1),('gloup',2000,300),
  ('miettes',2000,150),('voltige',1000,200),('vitrail',1000,200),('glow',2000,300),('zenith',2000,400),('lame',200,30),
  ('n2048',2000,300),('alambic',5000,600),('estran',4000,200),('lareussite',300,20),('yams',200,4),
  ('sablefort',5000,800),('lacueillette',600,80),('jardindesneuf',10000,1500),
  ('chatsperches',3,0.2),('tousabord',3,0.1),('porteaporte',3,0.1),('demontage',3,0.1),('triomarche',3,0.1),
  ('fromage',10000,800),('pluieetoiles',5000,1500),('flipper',500000,50000),('gratteciel',10,1.5),('touches',5000,1500),
  ('quilledor',150,3),('lignedefond',150,3),('cahincaha',300,40),('ileauxtrous',12,1),('patinoire',2,0.05)
on conflict (jeu) do update set base = excluded.base, par_seconde = excluded.par_seconde;
create table if not exists public.scores_suspects (
  joueur uuid not null references public.profils(id) on delete cascade, jeu text not null, source text not null,
  score bigint not null, secondes int not null, quand timestamptz not null default now(),
  primary key (joueur, jeu, source));
create table if not exists public.suspendus (joueur uuid primary key references public.profils(id) on delete cascade, quand timestamptz not null default now());
alter table public.regles_jeux enable row level security;
alter table public.scores_suspects enable row level security;
alter table public.suspendus enable row level security;

create or replace function public.controler_score() returns trigger
language plpgsql security definer set search_path = public as $$
declare r regles_jeux%rowtype; s int; j text;
begin
  if coalesce(current_setting('playzo.valide', true), '') = 'oui' then return new; end if;
  if exists (select 1 from suspendus where joueur = new.joueur) then return null; end if;
  if tg_table_name = 'records' then
    j := new.jeu;
    if exists (select 1 from records x where x.joueur = new.joueur and x.jeu = j and x.score >= new.score) then return new; end if;
    select coalesce(sum(secondes), 0) into s from activite where joueur = new.joueur and jeu = j;
  else
    j := tournoi_jeu(new.semaine);
    if exists (select 1 from tournoi x where x.joueur = new.joueur and x.semaine = new.semaine and x.score >= new.score) then return new; end if;
    select coalesce(sum(secondes), 0) into s from activite where joueur = new.joueur and jeu = j and jour >= new.semaine;
  end if;
  select * into r from regles_jeux where jeu = j;
  if not found then return new; end if;
  if new.score <= r.base + r.par_seconde * s then
    delete from scores_suspects x where x.joueur = new.joueur and x.jeu = j and x.source = tg_table_name and x.score <= new.score;
    return new;
  end if;
  insert into scores_suspects values (new.joueur, j, tg_table_name, new.score, s, now())
  on conflict (joueur, jeu, source) do update set score = excluded.score, secondes = excluded.secondes, quand = now()
  where excluded.score > scores_suspects.score;
  return null;
end $$;
drop trigger if exists records_controle on public.records;
create trigger records_controle before insert or update on public.records for each row execute function public.controler_score();
drop trigger if exists tournoi_controle on public.tournoi;
create trigger tournoi_controle before insert or update on public.tournoi for each row execute function public.controler_score();
create or replace function public.bloquer_suspendu() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from suspendus where joueur = new.joueur) then return null; end if;
  return new;
end $$;
drop trigger if exists activite_controle on public.activite;
create trigger activite_controle before insert on public.activite for each row execute function public.bloquer_suspendu();

-- Pour toi, dans SQL Editor :
--   select * from a_verifier;                       -> les scores en attente
--   select valider_score('Pseudo', 'jeu');          -> le score est bon, il entre au classement
--   select refuser_score('Pseudo', 'jeu');          -> il est jeté
--   select suspendre_joueur('Pseudo');              -> efface ses scores et son temps, et l'écarte des classements
--   select reintegrer_joueur('Pseudo');
create or replace view public.a_verifier with (security_invoker = true) as
  select p.pseudo, s.jeu, s.source, s.score, s.secondes, s.quand from scores_suspects s join profils p on p.id = s.joueur order by s.quand desc;
create or replace function public.valider_score(p_pseudo text, p_jeu text) returns int
language plpgsql security definer set search_path = public as $$
declare x scores_suspects%rowtype; n int := 0;
begin
  perform set_config('playzo.valide', 'oui', true);
  for x in select * from scores_suspects where joueur = id_de(p_pseudo) and jeu = p_jeu loop
    if x.source = 'records' then
      insert into records(joueur, jeu, score) values (x.joueur, x.jeu, x.score)
      on conflict (joueur, jeu) do update set score = excluded.score, quand = now() where excluded.score > records.score;
    elsif tournoi_jeu(tournoi_semaine()) = x.jeu then
      insert into tournoi(semaine, joueur, score) values (tournoi_semaine(), x.joueur, x.score)
      on conflict (semaine, joueur) do update set score = excluded.score, quand = now() where excluded.score > tournoi.score;
    end if;
    n := n + 1;
  end loop;
  delete from scores_suspects where joueur = id_de(p_pseudo) and jeu = p_jeu;
  perform set_config('playzo.valide', '', true);
  return n;
end $$;
create or replace function public.refuser_score(p_pseudo text, p_jeu text) returns void
language sql security definer set search_path = public as $$
  delete from scores_suspects where joueur = id_de(p_pseudo) and jeu = p_jeu
$$;
create or replace function public.suspendre_joueur(p_pseudo text) returns void
language plpgsql security definer set search_path = public as $$
declare a uuid := id_de(p_pseudo);
begin
  if a is null then raise exception 'pseudo inconnu'; end if;
  insert into suspendus(joueur) values (a) on conflict do nothing;
  delete from records where joueur = a; delete from tournoi where joueur = a; delete from activite where joueur = a;
  delete from scores_suspects where joueur = a;
end $$;
create or replace function public.reintegrer_joueur(p_pseudo text) returns void
language sql security definer set search_path = public as $$
  delete from suspendus where joueur = id_de(p_pseudo)
$$;

revoke all on public.a_verifier from anon, authenticated;
revoke execute on function public.sont_amis(uuid,uuid), public.id_de(text), public.mes_amis(), public.demandes_amis(), public.refuser_ami(text),
  public.retirer_ami(text), public.presence(), public.inviter(text,text,text), public.effacer_invitation(text), public.profil_ami(text),
  public.controler_score(), public.bloquer_suspendu(), public.valider_score(text,text), public.refuser_score(text,text),
  public.suspendre_joueur(text), public.reintegrer_joueur(text) from public, anon, authenticated;
grant execute on function public.mes_amis(), public.demandes_amis(), public.refuser_ami(text), public.retirer_ami(text), public.presence(),
  public.inviter(text,text,text), public.effacer_invitation(text), public.profil_ami(text) to authenticated;
commit;
