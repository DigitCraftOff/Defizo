-- Playzo : comptes, records et temps de jeu. À coller dans Supabase > SQL Editor.
create table public.profils (
  id uuid primary key references auth.users(id) on delete cascade,
  pseudo text not null check (pseudo ~ '^[[:alnum:]_ .-]{3,20}$' and pseudo = btrim(pseudo)),
  cree timestamptz not null default now(),
  xp int not null default 0,
  pieces int not null default 100 check (pieces >= 0),
  eclairs int not null default 50,
  eclairs_maj timestamptz not null default now(),
  serie int not null default 0,
  cadeau_le date,
  avatar text not null default 'zo',
  couleur text,
  titre text,
  cadre text,
  fond text
);
create unique index profils_pseudo_unique on public.profils (lower(pseudo));

-- plafond = plus grand score accepté (garde-fou contre les valeurs absurdes)
-- cat et ordre servent aux missions et au jeu du jour ; un jeu retiré du site passe simplement à ordre = null.
create table public.jeux (id text primary key, plafond bigint not null, cat text not null, ordre int);
insert into public.jeux (id, plafond, cat, ordre) values
 ('zephyr',10000,'action',0),
 ('verger',5000,'reflexion',1),
 ('miettes',10000000,'reflexion',2),
 ('voltige',20000,'action',3),
 ('vitrail',10000000,'reflexion',4),
 ('glow',1000000,'action',5),
 ('zenith',1000000,'action',6),
 ('lame',100000,'action',7),
 ('n2048',10000000,'reflexion',8),
 ('envol',40,'reflexion',9),
 ('alambic',200000,'reflexion',10),
 ('sirops',100,'reflexion',11),
 ('estran',39000,'reflexion',12),
 ('lareussite',2000,'reflexion',13),
 ('belote',5000,'societe',14),
 ('tarot',5000,'societe',15),
 ('rami',5000,'societe',16),
 ('president',5000,'societe',17),
 ('yams',375,'societe',18),
 ('dames',5000,'societe',19),
 ('morpion',5000,'societe',20),
 ('alignes',5000,'societe',21),
 ('petitbac',5000,'societe',22),
 ('chromo',5000,'societe',23),
 ('escalier',5000,'societe',24),
 ('plusbas',5000,'societe',25),
 ('troistours',5000,'societe',26),
 ('gloup',25000,'action',27),
 ('gouache',100,'action',28),
 ('enretard',40000,'action',29),
 ('coincoin',999,'action',30),
 ('sablefort',1000000,'action',31),
 ('letroquet',10000,'action',32),
 ('grandgalop',9999,'reflexion',33),
 ('deneige',100,'reflexion',34),
 ('lacueillette',4570,'reflexion',35),
 ('jardindesneuf',5000000,'reflexion',36)
on conflict (id) do update set plafond = excluded.plafond, cat = excluded.cat, ordre = excluded.ordre;

create table public.records (
  joueur uuid not null references public.profils(id) on delete cascade,
  jeu text not null references public.jeux(id),
  score bigint not null check (score > 0),
  quand timestamptz not null default now(),
  primary key (joueur, jeu)
);
create table public.activite (
  joueur uuid not null references public.profils(id) on delete cascade,
  jeu text not null references public.jeux(id),
  jour date not null default current_date,
  secondes int not null default 0,
  bonus_record boolean not null default false,
  primary key (joueur, jeu, jour)
);
create table public.battements (
  joueur uuid primary key references public.profils(id) on delete cascade,
  vu timestamptz not null
);

create table public.objets (id text primary key, type text not null, nom text not null, prix int not null, niveau int not null, valeur text not null, cents int not null default 0);
insert into public.objets values
 ('a_zo','avatar','Zo',0,1,'zo',0),
 ('a_chat','avatar','Chat',0,2,'chat',0),
 ('a_fraise','avatar','Fraise',200,1,'fraise',0),
 ('a_renard','avatar','Renard',200,1,'renard',0),
 ('a_grenouille','avatar','Grenouille',250,1,'grenouille',0),
 ('a_serpent','avatar','Serpent',300,2,'serpent',0),
 ('a_panda','avatar','Panda',350,2,'panda',0),
 ('a_pingouin','avatar','Pingouin',350,3,'pingouin',0),
 ('a_dragon','avatar','Dragon',400,3,'dragon',0),
 ('a_fee','avatar','Fée',500,4,'fee',0),
 ('a_hibou','avatar','Hibou',0,5,'hibou',0),
 ('a_poulpe','avatar','Poulpe',600,5,'poulpe',0),
 ('a_fusee','avatar','Robot',800,6,'fusee',0),
 ('a_lune','avatar','Lune',900,7,'lune',0),
 ('a_couronne','avatar','Couronne',1500,10,'couronne',0),
 ('a_licorne','avatar','Licorne',0,1,'licorne',199),
 ('a_astronaute','avatar','Astronaute',0,1,'astronaute',199),
 ('a_zo_or','avatar','Zo en or',0,1,'zo_or',-1),
 ('d_menthe','cadre','Anneau menthe',150,1,'menthe',0),
 ('d_pointille','cadre','Pointillés',250,2,'pointille',0),
 ('d_jetons','cadre','Ronde de jetons',500,3,'jetons',0),
 ('d_laurier','cadre','Laurier',0,8,'laurier',0),
 ('d_etoiles','cadre','Étoiles',900,6,'etoiles',0),
 ('d_flammes','cadre','Flammes',1200,9,'flammes',0),
 ('d_or','cadre','Cadre doré',0,1,'or',-1),
 ('f_nuit','fond','Nuit étoilée',300,1,'nuit',0),
 ('f_damier','fond','Damier',300,1,'damier',0),
 ('f_soleil','fond','Plein soleil',400,2,'soleil',0),
 ('f_foret','fond','Sous-bois',500,3,'foret',0),
 ('f_vagues','fond','Vagues',0,4,'vagues',0),
 ('f_confettis','fond','Confettis',800,5,'confettis',0),
 ('f_tomate','fond','Rouge borne',900,7,'tomate',0),
 ('f_aurore','fond','Aurore',0,1,'aurore',149),
 ('f_or','fond','Coffre doré',0,1,'or',-1),
 ('c_menthe','couleur','Menthe',300,1,'#0d7d55',0),
 ('c_rose','couleur','Rose',300,2,'#d0296a',0),
 ('c_tomate','couleur','Tomate',400,3,'#c2361f',0),
 ('c_violet','couleur','Violet',500,4,'#6b48e0',0),
 ('c_bleu','couleur','Bleu Playzo',600,5,'#2a3bd6',0),
 ('c_or','couleur','Or',1200,8,'#8a5d00',0),
 ('t_curieux','titre','Curieux',100,1,'Curieux',0),
 ('t_matinal','titre','Lève-tôt',300,1,'Lève-tôt',0),
 ('t_gourmand','titre','Gourmand',300,2,'Gourmand',0),
 ('t_charmeur','titre','Charmeur de serpents',500,3,'Charmeur de serpents',0),
 ('t_acharne','titre','Acharné',600,5,'Acharné',0),
 ('t_voltigeur','titre','Voltigeur',800,6,'Voltigeur',0),
 ('t_devin','titre','Devin',0,7,'Devin',0),
 ('t_legende','titre','Légende',2000,15,'Légende',0),
 ('t_fondateur','titre','Fondateur',0,1,'Fondateur',-1),
 ('r_eclairs','recharge','Recharge de 50 éclairs',150,1,'eclair',0),
 ('d_comete','cadre','Comète',0,1,'comete',-1),
 ('t_explorateur','titre','Explorateur',0,1,'Explorateur',-1),
 ('f_arcenciel','fond','Arc-en-ciel',0,1,'arcenciel',-1),
 ('d_coeurs','cadre','Cœurs',0,1,'coeurs',-1),
 ('t_reveur','titre','Rêveur',0,1,'Rêveur',-1),
 ('p_fondateur','pack','Pack Fondateur',0,1,'a_zo_or,d_or,f_or,t_fondateur',499),
 ('p_cosmos','pack','Pack Cosmos',0,1,'a_astronaute,d_comete,f_aurore,t_explorateur',399),
 ('p_feerie','pack','Pack Féerie',0,1,'a_licorne,d_coeurs,f_arcenciel,t_reveur',299),
 ('p_depart','pack','Pack Découverte',500,1,'a_panda,d_pointille,f_damier',0),
 ('h_bonnet','chapeau','Bonnet',0,2,'bonnet',0),
 ('h_casquette','chapeau','Casquette',150,1,'casquette',0),
 ('h_fete','chapeau','Chapeau de fête',200,1,'fete',0),
 ('h_casque','chapeau','Casque audio',400,3,'casque',0),
 ('h_pirate','chapeau','Tricorne pirate',500,4,'pirate',0),
 ('h_magicien','chapeau','Chapeau de magicien',700,6,'magicien',0),
 ('h_couronnep','chapeau','Petite couronne',0,12,'couronnep',0),
 ('h_champion','chapeau','Couronne de champion',0,1,'champion',-2),
 ('h_explorateur','chapeau','Chapeau d’explorateur',0,1,'explorateur',-2),
 ('l_rondes','lunettes','Lunettes rondes',0,3,'rondes',0),
 ('l_soleil','lunettes','Lunettes de soleil',250,1,'soleil',0),
 ('l_coeur','lunettes','Lunettes cœur',400,4,'coeur',0),
 ('l_pixel','lunettes','Lunettes pixel',600,7,'pixel',0),
 ('v_marin','tenue','Marinière',200,1,'marin',0),
 ('v_sweat','tenue','Sweat Playzo',0,4,'sweat',0),
 ('v_maillot','tenue','Maillot de foot',300,2,'maillot',0),
 ('v_pyjama','tenue','Pyjama étoilé',350,3,'pyjama',0),
 ('v_costume','tenue','Costume chic',800,8,'costume',0),
 ('v_armure','tenue','Armure',0,15,'armure',0),
 ('v_cape','tenue','Cape de héros',0,1,'cape',-2),
 ('o_ballon','objet','Ballon',150,1,'ballon',0),
 ('o_glace','objet','Glace',250,2,'glace',0),
 ('o_manette','objet','Manette',0,5,'manette',0),
 ('o_baguette','objet','Baguette magique',500,5,'baguette',0),
 ('o_epee','objet','Épée en mousse',0,10,'epee',0),
 ('o_fanion','objet','Fanion du tournoi',0,1,'fanion',-2),
 ('o_trophee','objet','Grand trophée',0,1,'trophee',-2),
 ('k_chaton','compagnon','Chaton',600,3,'chaton',0),
 ('k_poussin','compagnon','Poussin',0,6,'poussin',0),
 ('k_robot','compagnon','Petit robot',900,7,'robot',0),
 ('k_dragonnet','compagnon','Dragonnet',0,20,'dragonnet',0),
 ('k_fantome','compagnon','Fantôme timide',0,1,'fantome',-2),
 ('k_escargot','compagnon','Escargot voyageur',0,1,'escargot',-2),
 ('t_champion','titre','Champion',0,1,'Champion',-2);
create table public.possessions (
  joueur uuid not null references public.profils(id) on delete cascade,
  objet text not null references public.objets(id),
  primary key (joueur, objet)
);
-- Achats payés par carte (trace gardée même si le compte est supprimé).
create table public.achats (
  ref text primary key,
  joueur uuid references public.profils(id) on delete set null,
  objet text not null references public.objets(id),
  cents int not null,
  quand timestamptz not null default now()
);
-- Missions déjà encaissées : periode = le jour, ou le lundi de la semaine.
create table public.missions_prises (
  joueur uuid not null references public.profils(id) on delete cascade,
  cle text not null,
  periode date not null,
  primary key (joueur, cle, periode)
);
alter table public.achats enable row level security;
alter table public.missions_prises enable row level security;
alter table public.objets enable row level security;
alter table public.possessions enable row level security;

-- Aucun accès direct aux tables : tout passe par les fonctions ci-dessous.
alter table public.profils enable row level security;
alter table public.jeux enable row level security;
alter table public.records enable row level security;
alter table public.activite enable row level security;
alter table public.battements enable row level security;

create function public.mon_pseudo() returns text
language sql stable security definer set search_path = public as
$$ select pseudo from profils where id = auth.uid() $$;

create function public.choisir_pseudo(p text) returns text
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'connexion requise'; end if;
  insert into profils(id, pseudo) values (auth.uid(), btrim(p))
  on conflict (id) do update set pseudo = excluded.pseudo;
  return btrim(p);
end $$;

-- Niveau n à partir de 100 x (n-1)² XP. Jour compté à l'heure de Paris.
create function public.niveau(x int) returns int language sql immutable as $$ select floor(sqrt(x / 100.0))::int + 1 $$;
create function public.aujourdhui() returns date language sql stable as $$ select (now() at time zone 'Europe/Paris')::date $$;
-- 50 éclairs au maximum, 1 de plus toutes les 10 minutes.
create function public.eclairs_actuels(n int, maj timestamptz) returns int language sql stable as
$$ select least(50, n + floor(extract(epoch from now() - maj) / 600)::int) $$;

-- Ajoute XP et pièces (+100 pièces par niveau gagné). Interne : jamais appelable par un joueur.
create function public.donner(p uuid, gx int, gp int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare avant int; apres int;
begin
  select niveau(xp) into avant from profils where id = p for update;
  apres := niveau((select xp + gx from profils where id = p));
  update profils set xp = xp + gx, pieces = pieces + gp + 100 * (apres - avant) where id = p;
  return jsonb_build_object('xp', gx, 'pieces', gp + 100 * (apres - avant), 'niveau', case when apres > avant then apres end);
end $$;

-- Appelée pendant une partie. Le temps compté ne dépasse jamais le temps réellement écoulé.
create function public.enregistrer(p_jeu text, p_score bigint default 0, p_secondes int default 0)
returns jsonb language plpgsql security definer set search_path = public as $$
declare moi uuid := auth.uid(); max_score bigint; avant timestamptz; s int := 0; a activite%rowtype; jr profils%rowtype;
  m int := 0; boost int := 0; dispo int; gx int := 0; gp int := 0; mieux int := 0;
begin
  if moi is null then raise exception 'pseudo requis'; end if;
  select * into jr from profils where id = moi for update;
  if not found then raise exception 'pseudo requis'; end if;
  select plafond into max_score from jeux where id = p_jeu;
  if max_score is null then raise exception 'jeu inconnu'; end if;
  if p_secondes > 0 then
    insert into battements values (moi, now() - interval '60 seconds') on conflict (joueur) do nothing;
    select vu into avant from battements where joueur = moi for update;
    s := greatest(0, least(p_secondes, 60, floor(extract(epoch from now() - avant))::int));
  end if;
  if s > 0 then
    update battements set vu = now() where joueur = moi;
    insert into activite(joueur, jeu, jour) values (moi, p_jeu, aujourdhui()) on conflict do nothing;
    select * into a from activite where joueur = moi and jeu = p_jeu and jour = aujourdhui() for update;
    update activite set secondes = secondes + s where joueur = moi and jeu = p_jeu and jour = a.jour;
    m := (a.secondes + s) / 60 - a.secondes / 60;
    if m > 0 then
      dispo := eclairs_actuels(jr.eclairs, jr.eclairs_maj);
      boost := least(m, dispo);
      update profils set eclairs = dispo - boost,
        eclairs_maj = case when dispo >= 50 then now()
          else eclairs_maj + floor(extract(epoch from now() - eclairs_maj) / 600) * interval '10 minutes' end
      where id = moi;
      gx := 10 * (m + boost); gp := 2 * (m + boost);
    end if;
    if a.secondes < 60 and a.secondes + s >= 60 then gx := gx + 30; end if;  -- première partie du jour sur ce jeu
  end if;
  if p_score > 0 and p_score <= max_score then
    insert into records(joueur, jeu, score) values (moi, p_jeu, p_score)
    on conflict (joueur, jeu) do update set score = excluded.score, quand = now()
    where excluded.score > records.score;
    get diagnostics mieux = row_count;
    if mieux > 0 then  -- bonus record : une fois par jour et par jeu, après 30 s de jeu
      update activite set bonus_record = true
      where joueur = moi and jeu = p_jeu and jour = aujourdhui() and secondes >= 30 and not bonus_record;
      if found then gx := gx + 50; end if;
    end if;
  end if;
  return donner(moi, gx, gp);
end $$;

-- Le jeu du jour, le même pour tout le monde (même ordre que commun.js).
create function public.jeu_du_jour() returns text language sql stable as $$
  select id from jeux where ordre is not null order by ordre
  offset (aujourdhui() - date '1970-01-01') % greatest(1, (select count(*) from jeux where ordre is not null)) limit 1 $$;

-- Les 3 missions du jour (une facile, une moyenne, une corsée) et les 2 de la semaine, avec l'avancement.
create function public.missions(p uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  with j as (select aujourdhui() as d, date_trunc('week', aujourdhui())::date as lundi),
  jr as (select coalesce(sum(secondes), 0) / 60 as minutes,
      count(*) filter (where secondes >= 60) as jeux,
      coalesce(sum(secondes) filter (where jeu in (select id from jeux where cat = 'action')), 0) / 60 as action,
      coalesce(sum(secondes) filter (where jeu in (select id from jeux where cat <> 'action')), 0) / 60 as reflexion,
      count(*) filter (where bonus_record) as records,
      coalesce(sum(secondes) filter (where jeu = jeu_du_jour()), 0) / 60 as vedette
    from activite, j where joueur = p and jour = j.d),
  sem as (select count(distinct jour) filter (where secondes >= 60) as jours, coalesce(sum(secondes), 0) / 60 as minutes
    from activite, j where joueur = p and jour >= j.lundi),
  liste(cle, groupe, rang, cible, fait, jetons, xp) as (
    select v.* from jr, lateral (values
      ('min5', 0, 0, 5, jr.minutes, 60, 30), ('jeux2', 0, 1, 2, jr.jeux, 60, 30), ('vedette', 0, 2, 3, jr.vedette, 80, 40),
      ('action', 1, 0, 6, jr.action, 90, 50), ('reflexion', 1, 1, 6, jr.reflexion, 90, 50), ('jeux3', 1, 2, 3, jr.jeux, 90, 50),
      ('record', 2, 0, 1, jr.records, 120, 70), ('min15', 2, 1, 15, jr.minutes, 120, 70), ('jeux4', 2, 2, 4, jr.jeux, 120, 70)
    ) v
    union all
    select v.* from sem, lateral (values ('s_jours', 3, 0, 4, sem.jours, 250, 150), ('s_minutes', 3, 1, 60, sem.minutes, 250, 150)) v
  )
  select jsonb_agg(jsonb_build_object('cle', l.cle, 'semaine', l.groupe = 3, 'cible', l.cible, 'fait', least(l.fait, l.cible),
      'jetons', l.jetons, 'xp', l.xp, 'prise', exists (select 1 from missions_prises m where m.joueur = p and m.cle = l.cle
        and m.periode = case when l.groupe = 3 then j.lundi else j.d end)) order by l.groupe, l.rang)
  from liste l, j where l.groupe = 3 or l.rang = ((j.d - date '1970-01-01') + l.groupe) % 3
$$;

-- Un objet est à toi s'il est acheté, ou offert par ton niveau.
create function public.possede(p uuid, o text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from possessions where joueur = p and objet = o)
    or exists (select 1 from objets b, profils r where b.id = o and r.id = p and b.prix = 0 and b.cents = 0 and niveau(r.xp) >= b.niveau)
$$;

create function public.mon_etat() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('pseudo', p.pseudo, 'xp', p.xp, 'niveau', niveau(p.xp), 'pieces', p.pieces,
    'eclairs', eclairs_actuels(p.eclairs, p.eclairs_maj),
    'serie', case when p.cadeau_le >= aujourdhui() - 1 then p.serie else 0 end,
    'cadeau_dispo', p.cadeau_le is distinct from aujourdhui(),
    'missions', missions(p.id), 'jeu_du_jour', jeu_du_jour(),
    'avatar', p.avatar, 'couleur', p.couleur, 'titre', p.titre, 'cadre', p.cadre, 'fond', p.fond,
    'possede', (select coalesce(jsonb_agg(o.id), '[]') from objets o where possede(p.id, o.id)),
    'boutique', (select jsonb_agg(to_jsonb(o) order by o.niveau, o.prix) from objets o))
  from profils p where p.id = auth.uid()
$$;

-- Tes chiffres à toi, pour la page Profil et ses trophées.
create function public.mes_stats() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'records', (select coalesce(jsonb_object_agg(jeu, score), '{}') from records where joueur = auth.uid()),
    'secondes', (select coalesce(sum(secondes), 0) from activite where joueur = auth.uid()),
    'jeux', (select count(*) from (select jeu from activite where joueur = auth.uid() group by jeu having sum(secondes) >= 60) t),
    'jours', (select count(distinct jour) from activite where joueur = auth.uid() and secondes >= 60))
$$;

create function public.ouvrir_cadeau() returns jsonb
language plpgsql security definer set search_path = public as $$
declare jr profils%rowtype; n int;
begin
  select * into jr from profils where id = auth.uid() for update;
  if not found then raise exception 'pseudo requis'; end if;
  if jr.cadeau_le = aujourdhui() then raise exception 'cadeau déjà ouvert'; end if;
  n := case when jr.cadeau_le = aujourdhui() - 1 then jr.serie + 1 else 1 end;
  update profils set serie = n, cadeau_le = aujourdhui() where id = jr.id;
  return donner(jr.id, 20, 50 + 10 * least(n - 1, 6));
end $$;

create function public.reclamer_mission(p_cle text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare jr profils%rowtype; m jsonb; per date; gx int; gp int; coffre boolean := false;
begin
  select * into jr from profils where id = auth.uid() for update;
  if not found then raise exception 'pseudo requis'; end if;
  select x into m from jsonb_array_elements(missions(jr.id)) x where x->>'cle' = p_cle;
  if m is null then raise exception 'mission inconnue'; end if;
  if (m->>'prise')::boolean then raise exception 'mission déjà réclamée'; end if;
  if (m->>'fait')::int < (m->>'cible')::int then raise exception 'mission non terminée'; end if;
  per := case when (m->>'semaine')::boolean then date_trunc('week', aujourdhui())::date else aujourdhui() end;
  insert into missions_prises values (jr.id, p_cle, per);
  gx := (m->>'xp')::int; gp := (m->>'jetons')::int;
  -- les trois missions du jour encaissées : le coffre en plus
  if not (m->>'semaine')::boolean and not exists (select 1 from jsonb_array_elements(missions(jr.id)) x
      where not (x->>'semaine')::boolean and not (x->>'prise')::boolean) then
    coffre := true; gx := gx + 50; gp := gp + 100;
  end if;
  return donner(jr.id, gx, gp) || jsonb_build_object('coffre', coffre);
end $$;

create function public.acheter(p_objet text) returns void
language plpgsql security definer set search_path = public as $$
declare jr profils%rowtype; o objets%rowtype;
begin
  select * into jr from profils where id = auth.uid() for update;
  if not found then raise exception 'pseudo requis'; end if;
  select * into o from objets where id = p_objet;
  if not found then raise exception 'objet inconnu'; end if;
  if o.cents <> 0 then raise exception 'cet objet ne s’achète pas avec des jetons'; end if;
  if niveau(jr.xp) < o.niveau then raise exception 'niveau insuffisant'; end if;
  if o.type <> 'recharge' and possede(jr.id, o.id) then raise exception 'déjà à toi'; end if;
  if o.type = 'pack' and not exists (select 1 from unnest(string_to_array(o.valeur, ',')) x where not possede(jr.id, x)) then
    raise exception 'déjà à toi'; end if;
  if jr.pieces < o.prix then raise exception 'pas assez de jetons'; end if;
  if o.type = 'recharge' then
    if eclairs_actuels(jr.eclairs, jr.eclairs_maj) >= 50 then raise exception 'éclairs déjà au maximum'; end if;
    update profils set eclairs = 50, eclairs_maj = now() where id = jr.id;
  elsif o.type = 'pack' then
    insert into possessions select jr.id, x from unnest(string_to_array(o.valeur, ',')) x on conflict do nothing;
  else
    insert into possessions values (jr.id, o.id);
  end if;
  update profils set pieces = pieces - o.prix where id = jr.id;
end $$;

-- p_retirer : enlève la couleur, le titre, le cadre ou le fond.
create function public.equiper(p_objet text, p_retirer boolean default false) returns void
language plpgsql security definer set search_path = public as $$
declare o objets%rowtype; v text;
begin
  select * into o from objets where id = p_objet;
  if not found or o.type in ('recharge','pack') or not possede(auth.uid(), o.id) then raise exception 'objet non possédé'; end if;
  v := case when p_retirer then null else o.valeur end;
  if o.type = 'avatar' then update profils set avatar = o.valeur where id = auth.uid();
  elsif o.type = 'couleur' then update profils set couleur = v where id = auth.uid();
  elsif o.type = 'titre' then update profils set titre = v where id = auth.uid();
  elsif o.type = 'cadre' then update profils set cadre = v where id = auth.uid();
  else update profils set fond = v where id = auth.uid();
  end if;
end $$;

-- Livraison d'un achat par carte. Réservée au serveur (clé service_role), jamais au navigateur.
create function public.accorder(p_joueur uuid, p_objet text, p_ref text, p_cents int) returns boolean
language plpgsql security definer set search_path = public as $$
declare o objets%rowtype;
begin
  select * into o from objets where id = p_objet and cents > 0;
  if not found or not exists (select 1 from profils where id = p_joueur) then raise exception 'achat impossible'; end if;
  insert into achats(ref, joueur, objet, cents) values (p_ref, p_joueur, p_objet, p_cents) on conflict (ref) do nothing;
  if not found then return false; end if;  -- déjà livré
  insert into possessions
    select p_joueur, x from unnest(case when o.type = 'pack' then string_to_array(o.valeur, ',') else array[o.id] end) x
    on conflict do nothing;
  return true;
end $$;

-- 50 premiers, plus ta propre ligne si tu es plus loin. Ni e-mail ni identifiant exposés.
create function public.classement_jeu(p_jeu text)
returns table (rang bigint, pseudo text, score bigint, moi boolean, avatar text, couleur text, titre text, niveau int, cadre text)
language sql stable security definer set search_path = public as $$
  select * from (
    select rank() over (order by r.score desc) as rang, p.pseudo, r.score, coalesce(r.joueur = auth.uid(), false) as moi,
           p.avatar, p.couleur, p.titre, niveau(p.xp), p.cadre
    from records r join profils p on p.id = r.joueur where r.jeu = p_jeu
  ) t where t.rang <= 50 or t.moi order by t.rang, t.pseudo
$$;

-- Classement général : temps de jeu (p_jours = null pour depuis toujours).
create function public.classement_general(p_jours int default null)
returns table (rang bigint, pseudo text, secondes bigint, nb_jeux bigint, moi boolean, avatar text, couleur text, titre text, niveau int, cadre text)
language sql stable security definer set search_path = public as $$
  select * from (
    select rank() over (order by sum(a.secondes) desc) as rang, p.pseudo, sum(a.secondes)::bigint as secondes,
           count(distinct a.jeu) as nb_jeux, coalesce(p.id = auth.uid(), false) as moi,
           p.avatar, p.couleur, p.titre, niveau(p.xp), p.cadre
    from activite a join profils p on p.id = a.joueur
    where (p_jours is null or a.jour > aujourdhui() - p_jours) and a.secondes > 0
    group by p.id
  ) t where t.rang <= 50 or t.moi order by t.rang, t.pseudo
$$;

create function public.supprimer_mon_compte() returns void
language sql security definer set search_path = public as
$$ delete from auth.users where id = auth.uid() $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.classement_jeu(text), public.classement_general(int) to anon, authenticated;
grant execute on function public.accorder(uuid,text,text,int) to service_role;
grant execute on function public.mes_stats(), public.mon_etat(), public.ouvrir_cadeau(), public.reclamer_mission(text),
  public.acheter(text), public.equiper(text,boolean), public.mon_pseudo(), public.choisir_pseudo(text),
  public.enregistrer(text,bigint,int), public.supprimer_mon_compte() to authenticated;
