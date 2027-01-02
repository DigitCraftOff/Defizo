-- Défizo : comptes, records et temps de jeu. À coller dans Supabase > SQL Editor.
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
 ('jardindesneuf',5000000,'reflexion',36),
 ('chatsperches',150,'reflexion',37),
 ('tousabord',100,'reflexion',38),
 ('porteaporte',100,'reflexion',39),
 ('demontage',100,'reflexion',40),
 ('triomarche',100,'reflexion',41),
 ('fromage',500000,'action',42),
 ('pluieetoiles',3000000,'action',43),
 ('flipper',50000000,'action',44),
 ('gratteciel',1000,'action',45),
 ('touches',2000000,'action',46),
 ('quilledor',300,'action',47),
 ('lignedefond',1000,'action',48),
 ('cahincaha',20000,'action',49),
 ('ileauxtrous',108,'action',50),
 ('patinoire',5000,'action',51)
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
 ('c_bleu','couleur','Bleu Défizo',600,5,'#2a3bd6',0),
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
 ('v_sweat','tenue','Sweat Défizo',0,4,'sweat',0),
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
 ('t_createur','titre','Créateur de Défizo',0,1,'Créateur de Défizo',-3),
 ('d_createur','cadre','Cadre du Créateur',0,1,'createur',-3),
 ('f_createur','fond','Bannière du Créateur',0,1,'createur',-3),
 ('c_createur','couleur','Rouge du Créateur',0,1,'#e3172f',-3),
 ('v_createur','tenue','Habit du Créateur',0,1,'createur',-3),
 ('m_createur','monture','Manette royale',0,1,'createur',-3),
 ('x_createur','aura','Signature Défizo',0,1,'createur',-3),
 ('t_princesse','titre','Princesse de Défizo',0,1,'Princesse de Défizo',-3),
 ('d_princesse','cadre','Cadre de la Princesse',0,1,'princesse',-3),
 ('f_princesse','fond','Bannière de la Princesse',0,1,'princesse',-3),
 ('c_princesse','couleur','Rose de la Princesse',0,1,'#ff3f9e',-3),
 ('v_princesse','tenue','Robe de la Princesse',0,1,'princesse',-3),
 ('m_princesse','monture','Carrosse des cygnes',0,1,'princesse',-3),
 ('x_princesse','aura','Cœurs et papillons',0,1,'princesse',-3),
 ('t_emeraude','titre','Guerrier d’émeraude',0,1,'Guerrier d’émeraude',-3),
 ('d_emeraude','cadre','Cadre du Guerrier',0,1,'emeraude',-3),
 ('f_emeraude','fond','Bannière du Guerrier',0,1,'emeraude',-3),
 ('c_emeraude','couleur','Vert du Guerrier',0,1,'#18b45b',-3),
 ('v_emeraude','tenue','Armure d’émeraude',0,1,'emeraude',-3),
 ('m_emeraude','monture','Roc aux dragons',0,1,'emeraude',-3),
 ('x_emeraude','aura','Braises d’émeraude',0,1,'emeraude',-3),
 ('t_givre','titre','Givré',0,1,'Givré',-2),
 ('d_sapin','cadre','Cadre sapin',0,1,'sapin',-2),
 ('k_bonhomme','compagnon','Bonhomme de neige',0,1,'bonhomme',-2),
 ('t_marmotte','titre','Marmotte',0,1,'Marmotte',-2),
 ('t_flocon','titre','Flocon',0,1,'Flocon',-2),
 ('h_chapka','chapeau','Chapka',0,1,'chapka',-2),
 ('k_manchot','compagnon','Manchot',0,1,'manchot',-2),
 ('x_blizzard','aura','Blizzard',0,1,'blizzard',-2),
 ('t_yeti','titre','Yéti',0,1,'Yéti',-2),
 ('d_givre','cadre','Cadre de givre',0,1,'givre',-2),
 ('t_banquise','titre','Roi de la banquise',0,1,'Roi de la banquise',-2),
 ('m_luge','monture','Luge',0,1,'luge',-2),
 ('s_hiver','pass','Pass Grand froid',0,1,'hiver2027',699),
 ('t_fetard','titre','Fêtard',0,1,'Fêtard',-2),
 ('d_bonbon','cadre','Cadre bonbon',0,1,'bonbon',-2),
 ('k_coeurvolant','compagnon','Cœur volant',0,1,'coeurvolant',-2),
 ('t_coeurdor','titre','Cœur d’or',0,1,'Cœur d’or',-2),
 ('t_tendre','titre','Cœur tendre',0,1,'Cœur tendre',-2),
 ('h_serrecoeur','chapeau','Serre-tête à cœurs',0,1,'serrecoeur',-2),
 ('k_colombe','compagnon','Colombe',0,1,'colombe',-2),
 ('x_carnaval','aura','Confettis de carnaval',0,1,'carnaval',-2),
 ('t_arlequin','titre','Arlequin',0,1,'Arlequin',-2),
 ('d_serpentin','cadre','Cadre serpentins',0,1,'serpentin',-2),
 ('t_carnaval','titre','Roi du carnaval',0,1,'Roi du carnaval',-2),
 ('m_montgolfiere','monture','Montgolfière',0,1,'montgolfiere',-2),
 ('s_fevrier','pass','Pass Cœurs et confettis',0,1,'fevrier2027',699),
 ('t_pousse','titre','Jeune pousse',0,1,'Jeune pousse',-2),
 ('d_trefle','cadre','Cadre trèfle',0,1,'trefle',-2),
 ('k_rainette','compagnon','Rainette',0,1,'rainette',-2),
 ('t_soleil','titre','Rayon de soleil',0,1,'Rayon de soleil',-2),
 ('t_bourgeon','titre','Bourgeon',0,1,'Bourgeon',-2),
 ('h_coquille','chapeau','Coquille d’œuf',0,1,'coquille',-2),
 ('k_abeillette','compagnon','Petite abeille',0,1,'abeillette',-2),
 ('x_papillons','aura','Papillons',0,1,'papillons',-2),
 ('t_jardinier','titre','Main verte',0,1,'Main verte',-2),
 ('d_marguerite','cadre','Cadre marguerites',0,1,'marguerite',-2),
 ('t_printemps','titre','Roi du printemps',0,1,'Roi du printemps',-2),
 ('m_coccinelle','monture','Coccinelle',0,1,'coccinelle',-2),
 ('s_mars','pass','Pass Printemps',0,1,'mars2027',699),
 ('t_equipe','titre','Esprit d’équipe',0,1,'Esprit d’équipe',-2),
 ('d_blason','cadre','Cadre des blasons',0,1,'blason',-2),
 ('o_banniere','objet','Bannière de clan',0,1,'banniere',-2),
 ('t_guerrier','titre','Guerrier',0,1,'Guerrier',-2),
 ('d_bataille','cadre','Cadre de bataille',0,1,'bataille',-2),
 ('t_conquerant','titre','Conquérant',0,1,'Conquérant',-2),
 ('t_champion','titre','Champion',0,1,'Champion',-2),
 ('t_ambassadeur','titre','Ambassadeur',0,1,'Ambassadeur',-2);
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
