-- Défizo, mise à jour : amis, tournoi de la semaine, série et carnet sur le compte, personnage.
-- À coller en entier dans Supabase > SQL Editor, puis Run. Peut être relancé sans risque.
alter table public.profils add column if not exists perso jsonb not null default '{}';

-- debut objets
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
 ('t_ambassadeur','titre','Ambassadeur',0,1,'Ambassadeur',-2)
on conflict (id) do update set type = excluded.type, nom = excluded.nom, prix = excluded.prix, niveau = excluded.niveau, valeur = excluded.valeur, cents = excluded.cents;
-- fin objets

create table if not exists public.amis (
  joueur uuid not null references public.profils(id) on delete cascade,
  ami uuid not null references public.profils(id) on delete cascade,
  primary key (joueur, ami));
create table if not exists public.tournoi (
  semaine date not null, joueur uuid not null references public.profils(id) on delete cascade,
  score bigint not null, quand timestamptz not null default now(), primary key (semaine, joueur));
create table if not exists public.tournoi_prises (
  semaine date not null, joueur uuid not null references public.profils(id) on delete cascade, primary key (semaine, joueur));
create table if not exists public.carnets (
  joueur uuid primary key references public.profils(id) on delete cascade,
  tampons text[] not null default '{}', faits text[] not null default '{}',
  jour int not null default 0, fini int not null default 0, serie int not null default 0, meilleure int not null default 0);
create table if not exists public.paliers_pris (
  joueur uuid not null references public.profils(id) on delete cascade, cle text not null, primary key (joueur, cle));
alter table public.amis enable row level security;
alter table public.tournoi enable row level security;
alter table public.tournoi_prises enable row level security;
alter table public.carnets enable row level security;
alter table public.paliers_pris enable row level security;

-- ---------- Personnage ----------
create or replace function public.equiper(p_objet text, p_retirer boolean default false) returns void
language plpgsql security definer set search_path = public as $$
declare o objets%rowtype; v text;
begin
  select * into o from objets where id = p_objet;
  if not found or o.type in ('recharge','pack') or not coalesce(possede(auth.uid(), o.id), false) then raise exception 'objet non possédé'; end if;
  v := case when p_retirer then null else o.valeur end;
  if o.type = 'avatar' then update profils set avatar = o.valeur where id = auth.uid();
  elsif o.type = 'couleur' then update profils set couleur = v where id = auth.uid();
  elsif o.type = 'titre' then update profils set titre = v where id = auth.uid();
  elsif o.type = 'cadre' then update profils set cadre = v where id = auth.uid();
  elsif o.type = 'fond' then update profils set fond = v where id = auth.uid();
  elsif p_retirer then update profils set perso = perso - o.type where id = auth.uid();
  else update profils set perso = perso || jsonb_build_object(o.type, o.valeur) where id = auth.uid();
  end if;
end $$;

create or replace function public.mon_etat() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('pseudo', p.pseudo, 'xp', p.xp, 'niveau', niveau(p.xp), 'pieces', p.pieces,
    'eclairs', eclairs_actuels(p.eclairs, p.eclairs_maj),
    'serie', case when p.cadeau_le >= aujourdhui() - 1 then p.serie else 0 end,
    'cadeau_dispo', p.cadeau_le is distinct from aujourdhui(),
    'missions', missions(p.id), 'jeu_du_jour', jeu_du_jour(),
    'avatar', p.avatar, 'couleur', p.couleur, 'titre', p.titre, 'cadre', p.cadre, 'fond', p.fond, 'perso', p.perso,
    'possede', (select coalesce(jsonb_agg(o.id), '[]') from objets o where possede(p.id, o.id)),
    'boutique', (select jsonb_agg(to_jsonb(o) order by o.niveau, o.prix) from objets o))
  from profils p where p.id = auth.uid()
$$;

-- ---------- Amis ----------
create or replace function public.ajouter_ami(p_pseudo text) returns text
language plpgsql security definer set search_path = public as $$
declare a profils%rowtype;
begin
  if not exists (select 1 from profils where id = auth.uid()) then raise exception 'pseudo requis'; end if;
  select * into a from profils where lower(pseudo) = lower(btrim(p_pseudo));
  if not found then raise exception 'aucun joueur ne porte ce pseudo'; end if;
  if a.id = auth.uid() then raise exception 'c’est toi'; end if;
  if (select count(*) from amis where joueur = auth.uid()) >= 100 then raise exception '100 amis au maximum'; end if;
  insert into amis values (auth.uid(), a.id) on conflict do nothing;
  return a.pseudo;
end $$;
create or replace function public.retirer_ami(p_pseudo text) returns void
language sql security definer set search_path = public as $$
  delete from amis where joueur = auth.uid() and ami = (select id from profils where lower(pseudo) = lower(btrim(p_pseudo)))
$$;
create or replace function public.mes_amis() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('pseudo', p.pseudo, 'avatar', p.avatar, 'perso', p.perso, 'niveau', niveau(p.xp), 'titre', p.titre) order by lower(p.pseudo)), '[]')
  from amis a join profils p on p.id = a.ami where a.joueur = auth.uid()
$$;
drop function if exists public.classement_jeu_amis(text);
create or replace function public.classement_jeu_amis(p_jeu text)
returns table (rang bigint, pseudo text, score bigint, moi boolean, avatar text, couleur text, titre text, niveau int, cadre text)
language sql stable security definer set search_path = public as $$
  select rank() over (order by r.score desc), p.pseudo, r.score, r.joueur = auth.uid(), p.avatar, p.couleur, p.titre, niveau(p.xp), p.cadre
  from records r join profils p on p.id = r.joueur
  where r.jeu = p_jeu and (r.joueur = auth.uid() or r.joueur in (select ami from amis where joueur = auth.uid()))
  order by 1, 2
$$;
drop function if exists public.classement_general_amis(int);
create or replace function public.classement_general_amis(p_jours int default null)
returns table (rang bigint, pseudo text, secondes bigint, nb_jeux bigint, moi boolean, avatar text, couleur text, titre text, niveau int, cadre text)
language sql stable security definer set search_path = public as $$
  select rank() over (order by sum(a.secondes) desc), p.pseudo, sum(a.secondes)::bigint, count(distinct a.jeu), p.id = auth.uid(),
         p.avatar, p.couleur, p.titre, niveau(p.xp), p.cadre
  from activite a join profils p on p.id = a.joueur
  where (p_jours is null or a.jour > aujourdhui() - p_jours) and a.secondes > 0
    and (p.id = auth.uid() or p.id in (select ami from amis where joueur = auth.uid()))
  group by p.id order by 1, 2
$$;

-- ---------- Tournoi de la semaine (un jeu différent chaque lundi, même liste que commun.js) ----------
create or replace function public.tournoi_semaine() returns date language sql stable as $$ select date_trunc('week', aujourdhui())::date $$;
create or replace function public.tournoi_jeu(s date) returns text language sql immutable as $$
  select (array['enretard','coincoin','gouache','gloup','alambic','estran','sablefort','lacueillette'])[((s - date '1969-12-29') / 7) % 8 + 1]
$$;
create or replace function public.inscrire_tournoi(p_jeu text, p_score bigint) returns boolean
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not exists (select 1 from profils where id = auth.uid()) then return false; end if;
  if p_jeu is distinct from tournoi_jeu(tournoi_semaine()) or p_score is null or p_score <= 0
     or p_score > (select plafond from jeux where id = p_jeu) then return false; end if;
  insert into tournoi(semaine, joueur, score) values (tournoi_semaine(), auth.uid(), p_score)
  on conflict (semaine, joueur) do update set score = excluded.score, quand = now() where excluded.score > tournoi.score;
  get diagnostics n = row_count;
  return n > 0;
end $$;
create or replace function public.mon_tournoi() returns jsonb
language sql stable security definer set search_path = public as $$
  with r as (select t.semaine, t.joueur, rank() over (partition by t.semaine order by t.score desc) as rang, t.score
             from tournoi t where t.semaine >= tournoi_semaine() - 7)
  select jsonb_build_object(
    'jeu', tournoi_jeu(tournoi_semaine()), 'fin', tournoi_semaine() + 6,
    'classement', (select coalesce(jsonb_agg(jsonb_build_object('rang', r.rang, 'pseudo', p.pseudo, 'score', r.score, 'moi', coalesce(r.joueur = auth.uid(), false),
        'avatar', p.avatar, 'couleur', p.couleur, 'titre', p.titre, 'niveau', niveau(p.xp), 'cadre', p.cadre, 'perso', p.perso) order by r.rang, p.pseudo), '[]')
      from r join profils p on p.id = r.joueur where r.semaine = tournoi_semaine() and (r.rang <= 20 or r.joueur = auth.uid())),
    'precedent', (select jsonb_build_object('jeu', tournoi_jeu(r.semaine), 'rang', r.rang, 'score', r.score,
        'reclame', exists (select 1 from tournoi_prises x where x.semaine = r.semaine and x.joueur = r.joueur))
      from r where r.joueur = auth.uid() and r.semaine = tournoi_semaine() - 7))
$$;
create or replace function public.reclamer_tournoi() returns jsonb
language plpgsql security definer set search_path = public as $$
declare s date := tournoi_semaine() - 7; rg bigint; jetons int; objets_gagnes text[] := array['o_fanion'];
begin
  perform 1 from profils where id = auth.uid() for update;
  if not found then raise exception 'pseudo requis'; end if;
  select x.rang into rg from (select joueur, rank() over (order by score desc) as rang from tournoi where semaine = s) x where x.joueur = auth.uid();
  if rg is null then raise exception 'tu n’as pas joué la semaine dernière'; end if;
  insert into tournoi_prises values (s, auth.uid()) on conflict do nothing;
  if not found then raise exception 'récompense déjà prise'; end if;
  jetons := case rg when 1 then 500 when 2 then 350 when 3 then 250 else 80 end;
  if rg <= 3 then objets_gagnes := objets_gagnes || 'h_champion'::text; end if;
  if rg = 1 then objets_gagnes := objets_gagnes || 't_champion'::text; end if;
  insert into possessions select auth.uid(), unnest(objets_gagnes) on conflict do nothing;
  update profils set pieces = pieces + jetons where id = auth.uid();
  return jsonb_build_object('rang', rg, 'jetons', jetons, 'objets', to_jsonb(objets_gagnes));
end $$;

-- ---------- Série et carnet de tampons ----------
create or replace function public.synchro_carnet(p_tampons text[] default '{}', p_faits text[] default '{}', p_jour int default 0, p_fini int default 0, p_serie int default 0)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c carnets%rowtype; auj int := aujourdhui() - date '1970-01-01';
begin
  if not exists (select 1 from profils where id = auth.uid()) then raise exception 'pseudo requis'; end if;
  insert into carnets(joueur) values (auth.uid()) on conflict do nothing;
  select * into c from carnets where joueur = auth.uid() for update;
  c.tampons := array(select id from jeux where id = any(c.tampons || coalesce(p_tampons, '{}')) order by id);
  if p_jour between c.jour and auj then
    c.faits := array(select id from jeux where id = any(coalesce(p_faits, '{}') || case when p_jour = c.jour then c.faits else '{}' end) order by id);
    c.jour := p_jour;
  end if;
  if p_fini between 1 and auj and p_serie between 1 and 10000 and (p_fini > c.fini or (p_fini = c.fini and p_serie > c.serie)) then
    c.fini := p_fini; c.serie := p_serie;
  end if;
  c.meilleure := greatest(c.meilleure, c.serie);
  update carnets set tampons = c.tampons, faits = c.faits, jour = c.jour, fini = c.fini, serie = c.serie, meilleure = c.meilleure where joueur = auth.uid();
  return jsonb_build_object('tampons', to_jsonb(c.tampons), 'faits', to_jsonb(c.faits), 'jour', c.jour, 'fini', c.fini, 'serie', c.serie,
    'meilleure', c.meilleure, 'pris', (select coalesce(jsonb_agg(cle), '[]') from paliers_pris where joueur = auth.uid()));
end $$;
create or replace function public.reclamer_palier(p_cle text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c carnets%rowtype; ok boolean; objet text; jetons int := 0;
begin
  perform 1 from profils where id = auth.uid() for update;
  if not found then raise exception 'pseudo requis'; end if;
  select * into c from carnets where joueur = auth.uid();
  case p_cle
    when 'tampons10' then ok := cardinality(c.tampons) >= 10; objet := 'k_escargot';
    when 'tampons20' then ok := cardinality(c.tampons) >= 20; objet := 'v_cape';
    when 'tampons37' then ok := cardinality(c.tampons) >= (select count(*) from jeux where ordre is not null); objet := 'h_explorateur';
    when 'serie3' then ok := c.meilleure >= 3; jetons := 150;
    when 'serie7' then ok := c.meilleure >= 7; objet := 'k_fantome';
    when 'serie30' then ok := c.meilleure >= 30; objet := 'o_trophee';
    else raise exception 'récompense inconnue';
  end case;
  if not coalesce(ok, false) then raise exception 'pas encore gagné'; end if;
  insert into paliers_pris values (auth.uid(), p_cle) on conflict do nothing;
  if not found then raise exception 'récompense déjà prise'; end if;
  if objet is not null then insert into possessions values (auth.uid(), objet) on conflict do nothing; end if;
  update profils set pieces = pieces + jetons where id = auth.uid();
  return jsonb_build_object('objet', objet, 'jetons', jetons);
end $$;

revoke execute on function public.ajouter_ami(text), public.retirer_ami(text), public.mes_amis(), public.classement_jeu_amis(text),
  public.classement_general_amis(int), public.tournoi_semaine(), public.tournoi_jeu(date), public.inscrire_tournoi(text,bigint),
  public.mon_tournoi(), public.reclamer_tournoi(), public.synchro_carnet(text[],text[],int,int,int), public.reclamer_palier(text)
  from public, anon, authenticated;
grant execute on function public.mon_tournoi() to anon, authenticated;
grant execute on function public.ajouter_ami(text), public.retirer_ami(text), public.mes_amis(), public.classement_jeu_amis(text),
  public.classement_general_amis(int), public.inscrire_tournoi(text,bigint), public.reclamer_tournoi(),
  public.synchro_carnet(text[],text[],int,int,int), public.reclamer_palier(text) to authenticated;
