-- Saison et pass. À exécuter après maj-securite.sql. Peut être relancé sans danger.
begin;

insert into public.objets values
 ('a_patate','avatar','Patate',0,1,'patate',0),
 ('a_perso','avatar','Ton visage',0,1,'perso',0),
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
 ('a_chien','avatar','Chien',0,1,'chien',0),
 ('a_lapin','avatar','Lapin',0,1,'lapin',0),
 ('a_ours','avatar','Ours',250,1,'ours',0),
 ('a_cochon','avatar','Cochon',300,1,'cochon',0),
 ('a_koala','avatar','Koala',450,2,'koala',0),
 ('a_monstre','avatar','Monstre',500,2,'monstre',0),
 ('a_singe','avatar','Singe',500,3,'singe',0),
 ('a_vache','avatar','Vache',550,3,'vache',0),
 ('a_cactus','avatar','Cactus',650,4,'cactus',0),
 ('a_axolotl','avatar','Axolotl',800,4,'axolotl',0),
 ('a_alien','avatar','Extraterrestre',800,5,'alien',0),
 ('a_tigre','avatar','Tigre',900,5,'tigre',0),
 ('a_spectre','avatar','Spectre',1000,6,'spectre',0),
 ('a_lion','avatar','Lion',1200,7,'lion',0),
 ('a_trex','avatar','T-Rex',1500,8,'trex',0),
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
 ('e_ronds','yeux','Yeux ronds',0,1,'ronds',0),
 ('e_joyeux','yeux','Yeux rieurs',0,1,'joyeux',0),
 ('e_brillants','yeux','Yeux brillants',200,1,'brillants',0),
 ('e_clin','yeux','Clin d’œil',200,1,'clin',0),
 ('e_dodo','yeux','Endormi',250,2,'dodo',0),
 ('e_coquin','yeux','Air coquin',300,3,'coquin',0),
 ('e_etoiles','yeux','Yeux étoilés',700,6,'etoiles',0),
 ('e_coeurs','yeux','Yeux cœurs',700,5,'coeurs',0),
 ('e_spirales','yeux','Tête qui tourne',600,4,'spirales',0),
 ('e_cyclope','yeux','Cyclope',900,8,'cyclope',0),
 ('g_sourire','bouche','Sourire',0,1,'sourire',0),
 ('g_rire','bouche','Grand rire',0,1,'rire',0),
 ('g_langue','bouche','Langue tirée',150,1,'langue',0),
 ('g_oh','bouche','Bouche en O',150,1,'oh',0),
 ('g_chat','bouche','Museau de chat',250,2,'chat',0),
 ('g_dents','bouche','Dents de lapin',300,2,'dents',0),
 ('g_moustache','bouche','Moustache',500,3,'moustache',0),
 ('g_bulle','bouche','Chewing-gum',600,4,'bulle',0),
 ('g_vampire','bouche','Vampire',700,7,'vampire',0),
 ('j_echarpe','cou','Écharpe',150,1,'echarpe',0),
 ('j_papillon','cou','Nœud papillon',200,1,'papillon',0),
 ('j_cravate','cou','Cravate',300,2,'cravate',0),
 ('j_hawaien','cou','Collier de fleurs',350,3,'hawaien',0),
 ('j_collier','cou','Collier doré',1200,9,'collier',0),
 ('j_medaille','cou','Médaille d’or',0,10,'medaille',0),
 ('w_sac','dos','Sac à dos',250,1,'sac',0),
 ('w_surf','dos','Planche de surf',600,3,'surf',0),
 ('w_carapace','dos','Carapace',700,4,'carapace',0),
 ('w_papillon','dos','Ailes de papillon',900,5,'papillon',0),
 ('w_chauve','dos','Ailes de chauve-souris',1200,7,'chauve',0),
 ('w_ange','dos','Ailes d’ange',1800,9,'ange',0),
 ('w_jetpack','dos','Jetpack',2200,11,'jetpack',0),
 ('w_soleil','dos','Halo de soleil',3000,16,'soleil',0),
 ('n_neige','pelage','Pelage neige',200,1,'neige',0),
 ('n_rose','pelage','Pelage rose',300,1,'rose',0),
 ('n_menthe','pelage','Pelage menthe',300,2,'menthe',0),
 ('n_nuit','pelage','Pelage bleu nuit',500,3,'nuit',0),
 ('n_tomate','pelage','Pelage tomate',500,4,'tomate',0),
 ('n_violet','pelage','Pelage violet',600,5,'violet',0),
 ('n_ombre','pelage','Pelage ombre',900,7,'ombre',0),
 ('n_or','pelage','Pelage doré',2500,14,'or',0),
 ('s_clair','peau','Claire',0,1,'clair',0),
 ('s_peche','peau','Pêche',0,1,'peche',0),
 ('s_dore','peau','Dorée',0,1,'dore',0),
 ('s_ambre','peau','Ambrée',0,1,'ambre',0),
 ('s_brun','peau','Brune',0,1,'brun',0),
 ('s_ebene','peau','Ébène',0,1,'ebene',0),
 ('q_court','coiffure','Court',0,1,'court',0),
 ('q_long','coiffure','Long',0,1,'long',0),
 ('q_carre','coiffure','Carré',0,1,'carre',0),
 ('q_boucles','coiffure','Boucles',0,1,'boucles',0),
 ('q_afro','coiffure','Afro',0,1,'afro',0),
 ('q_chignon','coiffure','Chignon',0,1,'chignon',0),
 ('q_couettes','coiffure','Couettes',0,1,'couettes',0),
 ('q_crete','coiffure','Crête',0,1,'crete',0),
 ('q_rase','coiffure','Rasé',0,1,'rase',0),
 ('u_noir','teinte','Noir',0,1,'noir',0),
 ('u_chatain','teinte','Châtain',0,1,'chatain',0),
 ('u_blond','teinte','Blond',0,1,'blond',0),
 ('u_roux','teinte','Roux',0,1,'roux',0),
 ('u_blanc','teinte','Blanc',0,3,'blanc',0),
 ('u_bleu','teinte','Bleu',200,1,'bleu',0),
 ('u_rose','teinte','Rose',200,1,'rose',0),
 ('u_vert','teinte','Vert',300,2,'vert',0),
 ('u_violet','teinte','Violet',300,3,'violet',0),
 ('h_bonnet','chapeau','Bonnet',0,2,'bonnet',0),
 ('h_casquette','chapeau','Casquette',150,1,'casquette',0),
 ('h_fete','chapeau','Chapeau de fête',200,1,'fete',0),
 ('h_bandeau','chapeau','Bandeau',100,1,'bandeau',0),
 ('h_fleurs','chapeau','Couronne de fleurs',250,1,'fleurs',0),
 ('h_paille','chapeau','Chapeau de paille',200,2,'paille',0),
 ('h_chat','chapeau','Oreilles de chat',350,2,'chat',0),
 ('h_casque','chapeau','Casque audio',400,3,'casque',0),
 ('h_pirate','chapeau','Tricorne pirate',500,4,'pirate',0),
 ('h_magicien','chapeau','Chapeau de magicien',700,6,'magicien',0),
 ('h_couronnep','chapeau','Petite couronne',0,12,'couronnep',0),
 ('h_champion','chapeau','Couronne de champion',0,1,'champion',-2),
 ('h_explorateur','chapeau','Chapeau d’explorateur',0,1,'explorateur',-2),
 ('h_parrain','chapeau','Haut-de-forme doré',0,1,'parrain',-2),
 ('l_rondes','lunettes','Lunettes rondes',0,3,'rondes',0),
 ('l_soleil','lunettes','Lunettes de soleil',250,1,'soleil',0),
 ('l_coeur','lunettes','Lunettes cœur',400,4,'coeur',0),
 ('l_monocle','lunettes','Monocle',450,5,'monocle',0),
 ('l_ski','lunettes','Masque de ski',500,6,'ski',0),
 ('l_pixel','lunettes','Lunettes pixel',600,7,'pixel',0),
 ('v_marin','tenue','Marinière',200,1,'marin',0),
 ('v_sweat','tenue','Sweat Playzo',0,4,'sweat',0),
 ('v_maillot','tenue','Maillot de foot',300,2,'maillot',0),
 ('v_hawai','tenue','Chemise à fleurs',250,1,'hawai',0),
 ('v_blouson','tenue','Blouson en jean',350,2,'blouson',0),
 ('v_robe','tenue','Robe à pois',300,1,'robe',0),
 ('v_pyjama','tenue','Pyjama étoilé',350,3,'pyjama',0),
 ('v_kimono','tenue','Kimono',600,5,'kimono',0),
 ('v_costume','tenue','Costume chic',800,8,'costume',0),
 ('v_armure','tenue','Armure',0,15,'armure',0),
 ('v_cape','tenue','Cape de héros',0,1,'cape',-2),
 ('v_panda','tenue','Grenouillère panda',600,1,'panda',0),
 ('v_abeille','tenue','Abeille',700,2,'abeille',0),
 ('v_dino','tenue','Dinosaure',800,3,'dino',0),
 ('v_requin','tenue','Requin',900,4,'requin',0),
 ('v_chef','tenue','Grand chef',800,3,'chef',0),
 ('v_pirate','tenue','Capitaine pirate',1000,5,'pirate',0),
 ('v_ninja','tenue','Ninja',1100,6,'ninja',0),
 ('v_sorciere','tenue','Sorcellerie',1100,7,'sorciere',0),
 ('v_banane','tenue','Banane géante',1200,5,'banane',0),
 ('v_robot','tenue','Robot en carton',1200,8,'robot',0),
 ('v_heros','tenue','Super-justicier',1500,9,'heros',0),
 ('v_astronaute','tenue','Cosmonaute',1800,10,'astronaute',0),
 ('v_chevalier','tenue','Chevalier',2000,12,'chevalier',0),
 ('v_roi','tenue','Habits royaux',3000,18,'roi',0),
 ('v_solaire','tenue','Phénix solaire',5000,15,'solaire',0),
 ('v_galaxie','tenue','Galaxie',6000,18,'galaxie',0),
 ('v_givre','tenue','Roi du givre',7000,20,'givre',0),
 ('v_cyber','tenue','Cyber néon',9000,24,'cyber',0),
 ('v_ombre','tenue','Seigneur des ombres',12000,30,'ombre',0),
 ('b_jean','bas','Jean',0,1,'jean',0),
 ('b_jogging','bas','Jogging',100,1,'jogging',0),
 ('b_short','bas','Short',120,1,'short',0),
 ('b_cargo','bas','Pantalon à poches',200,2,'cargo',0),
 ('b_jupe','bas','Jupe plissée',200,1,'jupe',0),
 ('b_tutu','bas','Tutu',400,3,'tutu',0),
 ('b_dore','bas','Pantalon doré',1500,12,'dore',0),
 ('z_baskets','chaussures','Baskets rouges',0,1,'baskets',0),
 ('z_vertes','chaussures','Baskets vertes',100,1,'vertes',0),
 ('z_sandales','chaussures','Sandales',120,1,'sandales',0),
 ('z_bottes','chaussures','Bottes',250,2,'bottes',0),
 ('z_lapins','chaussures','Chaussons lapin',350,2,'lapins',0),
 ('z_patins','chaussures','Patins à roulettes',500,4,'patins',0),
 ('z_lumiere','chaussures','Baskets lumineuses',900,7,'lumiere',0),
 ('z_or','chaussures','Baskets en or',2000,14,'or',0),
 ('o_ballon','objet','Ballon',150,1,'ballon',0),
 ('o_glace','objet','Glace',250,2,'glace',0),
 ('o_ballons','objet','Grappe de ballons',300,1,'ballons',0),
 ('o_manette','objet','Manette',0,5,'manette',0),
 ('o_guitare','objet','Guitare',500,3,'guitare',0),
 ('o_parapluie','objet','Parapluie',350,2,'parapluie',0),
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
 ('k_minizo','compagnon','Mini Zo',0,1,'minizo',-2),
 ('m_skate','monture','Skate',300,1,'skate',0),
 ('m_trottinette','monture','Trottinette',500,2,'trottinette',0),
 ('m_canard','monture','Bouée canard',700,3,'canard',0),
 ('m_tortue','monture','Tortue géante',900,4,'tortue',0),
 ('m_nuage','monture','Nuage',1200,5,'nuage',0),
 ('m_balai','monture','Balai volant',1400,6,'balai',0),
 ('m_cheval','monture','Cheval de manège',1600,7,'cheval',0),
 ('m_tapis','monture','Tapis volant',2000,8,'tapis',0),
 ('m_ovni','monture','Soucoupe',2500,10,'ovni',0),
 ('m_licorne','monture','Licorne',3000,12,'licorne',0),
 ('m_fusee','monture','Fusée',3500,15,'fusee',0),
 ('m_dragon','monture','Dragon',5000,20,'dragon',0),
 ('m_moto','monture','Moto de feu',2200,9,'moto',0),
 ('m_loup','monture','Loup géant',2800,11,'loup',0),
 ('m_baleine','monture','Baleine volante',4000,16,'baleine',0),
 ('m_phenix','monture','Phénix',8000,24,'phenix',0),
 ('m_dragonor','monture','Dragon d’or',12000,30,'dragonor',0),
 ('x_bulles','aura','Bulles',400,2,'bulles',0),
 ('x_notes','aura','Notes de musique',500,3,'notes',0),
 ('x_coeurs','aura','Pluie de cœurs',600,4,'coeurs',0),
 ('x_neige','aura','Flocons',700,5,'neige',0),
 ('x_etincelles','aura','Étincelles',1000,7,'etincelles',0),
 ('x_flammes','aura','Flammes',1500,10,'flammes',0),
 ('x_arcenciel','aura','Arc-en-ciel',2500,14,'arcenciel',0),
 ('x_or','aura','Pluie d’or',0,1,'or',-2),
 ('t_givre','titre','Givré',0,1,'Givré',-2),
 ('k_bonhomme','compagnon','Bonhomme de neige',0,1,'bonhomme',-2),
 ('t_flocon','titre','Flocon',0,1,'Flocon',-2),
 ('h_chapka','chapeau','Chapka',0,1,'chapka',-2),
 ('k_manchot','compagnon','Manchot',0,1,'manchot',-2),
 ('x_blizzard','aura','Blizzard',0,1,'blizzard',-2),
 ('t_yeti','titre','Yéti',0,1,'Yéti',-2),
 ('m_luge','monture','Luge',0,1,'luge',-2),
 ('s_hiver','pass','Pass Grand froid',0,1,'hiver2027',399),
 ('t_equipe','titre','Esprit d’équipe',0,1,'Esprit d’équipe',-2),
 ('d_blason','cadre','Cadre des blasons',0,1,'blason',-2),
 ('o_banniere','objet','Bannière de clan',0,1,'banniere',-2),
 ('t_guerrier','titre','Guerrier',0,1,'Guerrier',-2),
 ('d_bataille','cadre','Cadre de bataille',0,1,'bataille',-2),
 ('t_conquerant','titre','Conquérant',0,1,'Conquérant',-2),
 ('t_champion','titre','Champion',0,1,'Champion',-2),
 ('t_ambassadeur','titre','Ambassadeur',0,1,'Ambassadeur',-2)
on conflict (id) do update set type = excluded.type, nom = excluded.nom, prix = excluded.prix, niveau = excluded.niveau, valeur = excluded.valeur, cents = excluded.cents;

create table if not exists public.saisons (id text primary key, nom text not null, debut date not null, fin date not null, pass_objet text not null references public.objets(id));
insert into public.saisons values ('hiver2027','Grand froid','2026-12-29','2027-01-31','s_hiver')
  on conflict (id) do update set nom = excluded.nom, debut = excluded.debut, fin = excluded.fin, pass_objet = excluded.pass_objet;
create table if not exists public.saison_paliers (saison text not null references public.saisons(id) on delete cascade, palier int not null, voie text not null check (voie in ('libre','pass')),
  jetons int not null default 0, objet text references public.objets(id), primary key (saison, palier, voie));
insert into public.saison_paliers values
 ('hiver2027',1,'libre',100,null),
 ('hiver2027',2,'libre',100,null),
 ('hiver2027',3,'libre',150,null),
 ('hiver2027',4,'libre',150,null),
 ('hiver2027',5,'libre',0,'t_givre'),
 ('hiver2027',6,'libre',150,null),
 ('hiver2027',7,'libre',200,null),
 ('hiver2027',8,'libre',200,null),
 ('hiver2027',9,'libre',250,null),
 ('hiver2027',10,'libre',0,'k_bonhomme'),
 ('hiver2027',1,'pass',150,'t_flocon'),
 ('hiver2027',2,'pass',200,null),
 ('hiver2027',3,'pass',150,'h_chapka'),
 ('hiver2027',4,'pass',250,null),
 ('hiver2027',5,'pass',200,'k_manchot'),
 ('hiver2027',6,'pass',250,null),
 ('hiver2027',7,'pass',200,'x_blizzard'),
 ('hiver2027',8,'pass',300,'t_yeti'),
 ('hiver2027',9,'pass',300,null),
 ('hiver2027',10,'pass',500,'m_luge')
  on conflict (saison, palier, voie) do update set jetons = excluded.jetons, objet = excluded.objet;
create table if not exists public.saison_points (saison text not null references public.saisons(id) on delete cascade, joueur uuid not null references public.profils(id) on delete cascade, points int not null default 0, primary key (saison, joueur));
create table if not exists public.saison_prises (saison text not null references public.saisons(id) on delete cascade, joueur uuid not null references public.profils(id) on delete cascade,
  palier int not null, voie text not null, quand timestamptz not null default now(), primary key (saison, joueur, palier, voie));
alter table public.saisons enable row level security;
alter table public.saison_paliers enable row level security;
alter table public.saison_points enable row level security;
alter table public.saison_prises enable row level security;
revoke all on public.saisons, public.saison_paliers, public.saison_points, public.saison_prises from anon, authenticated;
grant select on public.saisons to service_role;

-- Les points de saison sont l'XP gagnée pendant la saison.
create or replace function public.compter_saison() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.xp > old.xp and not exists (select 1 from suspendus where joueur = new.id) then
    insert into saison_points (saison, joueur, points)
      select s.id, new.id, new.xp - old.xp from saisons s where aujourdhui() between s.debut and s.fin
      on conflict (saison, joueur) do update set points = saison_points.points + excluded.points;
  end if;
  return null;
end $$;
drop trigger if exists profils_saison on public.profils;
create trigger profils_saison after update of xp on public.profils for each row execute function public.compter_saison();

create or replace function public.ma_saison() returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', s.id, 'nom', s.nom, 'fin', s.fin, 'jours', s.fin - aujourdhui() + 1, 'pas', 300,
    'points', coalesce((select points from saison_points where saison = s.id and joueur = auth.uid()), 0),
    'pass', possede(auth.uid(), s.pass_objet), 'pass_objet', s.pass_objet, 'prix', o.cents,
    'paliers', (select jsonb_agg(jsonb_build_object('palier', p.palier, 'voie', p.voie, 'jetons', p.jetons, 'objet', p.objet, 'nom', b.nom, 'type', b.type, 'valeur', b.valeur,
        'pris', exists (select 1 from saison_prises x where x.saison = s.id and x.joueur = auth.uid() and x.palier = p.palier and x.voie = p.voie)) order by p.palier, p.voie)
      from saison_paliers p left join objets b on b.id = p.objet where p.saison = s.id))
  from saisons s join objets o on o.id = s.pass_objet where aujourdhui() between s.debut and s.fin limit 1
$$;

create or replace function public.prendre_palier(p_palier int, p_voie text) returns void language plpgsql security definer set search_path = public as $$
declare moi uuid := auth.uid(); s saisons%rowtype; p saison_paliers%rowtype; n int;
begin
  select * into s from saisons where aujourdhui() between debut and fin limit 1;
  if moi is null or s.id is null then raise exception 'aucune saison en cours'; end if;
  select * into p from saison_paliers where saison = s.id and palier = p_palier and voie = p_voie;
  if p.saison is null then raise exception 'palier inconnu'; end if;
  if coalesce((select points from saison_points where saison = s.id and joueur = moi), 0) < p.palier * 300 then raise exception 'palier pas encore atteint'; end if;
  if p.voie = 'pass' and not possede(moi, s.pass_objet) then raise exception 'il faut le pass'; end if;
  insert into saison_prises (saison, joueur, palier, voie) values (s.id, moi, p.palier, p.voie) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 0 then raise exception 'déjà pris'; end if;
  if p.jetons > 0 then update profils set pieces = pieces + p.jetons where id = moi; end if;
  if p.objet is not null then insert into possessions (joueur, objet) values (moi, p.objet) on conflict do nothing; end if;
end $$;

-- Pass remboursé (la possession est retirée) : les récompenses du pass repartent avec lui.
create or replace function public.retirer_saison() returns trigger language plpgsql security definer set search_path = public as $$
declare s record; total int;
begin
  for s in select id from saisons where pass_objet = old.objet loop
    select coalesce(sum(p.jetons), 0) into total from saison_prises x join saison_paliers p on p.saison = x.saison and p.palier = x.palier and p.voie = x.voie
      where x.saison = s.id and x.joueur = old.joueur and x.voie = 'pass';
    update profils set pieces = greatest(0, pieces - total) where id = old.joueur;
    delete from possessions where joueur = old.joueur and objet in (select objet from saison_paliers where saison = s.id and voie = 'pass' and objet is not null);
    delete from saison_prises where saison = s.id and joueur = old.joueur and voie = 'pass';
  end loop;
  return null;
end $$;
drop trigger if exists possessions_saison on public.possessions;
create trigger possessions_saison after delete on public.possessions for each row execute function public.retirer_saison();

revoke execute on function public.retirer_saison(), public.compter_saison(), public.ma_saison(), public.prendre_palier(int,text) from public, anon, authenticated;
grant execute on function public.ma_saison(), public.prendre_palier(int,text) to authenticated;
commit;
