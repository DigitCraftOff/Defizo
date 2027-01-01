# La liste des jeux, en un seul endroit. python3 jeux.py écrit jeux.js, supabase/jeux.sql et le bloc de schema.sql.
# AJOUTER UN JEU : dossier jeux/<id>/, images img/<id>.webp et img/<id>-h.webp, une fiche ci-dessous,
# puis « python3 jeux.py && python3 build.py » et coller supabase/jeux.sql dans Supabase.
# lire = comment retrouver le record dans le stockage du jeu (JavaScript). plafond = plus grand score accepté.
# Ranger aussi le jeu dans FAMILLES et mettre son id dans RECENTS pour l'étiquette « Nouveau » ; paysage=True pour une image large en page d'accueil.
import json, os, re
JEUX = [
  dict(id='zephyr', nom='Zéphyr', cat='action', genre='Vol', desc='Bats des ailes et suis la fée à travers la forêt.', unite='troncs', c='#5fe0a8', pos='50%', plafond=10000, lire="() => Math.max(0, ...Object.values(json('pli.v1').best || {}).map(num))"),
  dict(id='verger', nom='Verger Enchanté', cat='reflexion', genre='Fruits à aligner', desc='Aligne trois fruits et avance le long du parcours.', unite='étoiles', c='#a6e05a', pos='50%', plafond=5000, lire="() => somme(json('maree-haute').stars, x => x)"),
  dict(id='miettes', nom='Miettes la pâtisserie', cat='reflexion', genre='Fusion', desc='Lâche les douceurs et fusionne les pareilles.', unite='points', c='#ff9ec0', pos='50%', plafond=10000000, lire="() => num(json('miettes.v1').record)"),
  dict(id='voltige', nom='Voltige', cat='action', genre='Saut en rythme', desc='Saute au bon moment, en musique.', unite='points de parcours', c='#d16bff', pos='35%', plafond=20000, lire="() => somme(json('voltige1').best, x => x.n)", paysage=True),
  dict(id='vitrail', nom='Vitrail', cat='reflexion', genre='Blocs', desc='Pose les blocs et complète les lignes.', unite='points', c='#9d8cff', pos='50%', plafond=10000000, lire="() => num(localStorage.getItem('vitrail-best'))"),
  dict(id='glow', nom='Glowyrm.io', cat='action', genre='Serpent, en paysage', desc='Grandis et coince les autres serpents.', unite='points', c='#39f5c0', pos='68%', plafond=1000000, lire="() => num(localStorage.getItem('serpent_best'))", paysage=True),
  dict(id='zenith', nom='Zénith', cat='action', genre='Ascension', desc='Rebondis de plateforme en plateforme.', unite='points', c='#7db8ff', pos='50%', plafond=1000000, lire="() => num(json('lumibond.v1').record)"),
  dict(id='lame', nom='Coup de Lame', cat='action', genre='Tranche, en paysage', desc='Tranche les fruits, évite les pièges.', unite='points (Classique)', c='#ff6b6b', pos='50%', plafond=100000, lire="() => num((json('coupdelame').best || {}).classic)", paysage=True),
  dict(id='n2048', nom='2048', cat='reflexion', genre='Nombres', desc='Glisse et additionne jusqu’à 2048.', unite='points', c='#ffd04d', pos='50%', plafond=10000000, lire="() => num(json('abysses2048').best)"),
  dict(id='envol', nom='Envol', cat='reflexion', genre='Oiseaux en papier', desc='Libère les oiseaux et découvre le dessin caché.', unite='niveaux réussis', c='#ff6f61', pos='50%', plafond=40, lire="() => num(json('playzo.envol').record)", nouveau=True),
  dict(id='alambic', nom='Alambic', cat='reflexion', genre='Tir de bulles', desc='Vise et lâche pour réunir trois bulles de même couleur avant que le plafond ne descende trop bas.', unite='points', c='#b45ad8', pos='50%', plafond=200000, lire="() => num(json('playzo.alambic').record)", nouveau=True),
  dict(id='sirops', nom='Sirops', cat='reflexion', genre='Tri de couleurs', desc='Touche une bouteille, puis celle qui la reçoit, jusqu’à n’avoir qu’un sirop par bouteille.', unite='niveaux réussis', c='#e8536a', pos='50%', plafond=100, lire="() => num(json('playzo.sirops').record)", nouveau=True),
  dict(id='estran', nom='Estran', cat='reflexion', genre='Mahjong des paires', desc='Touche deux galets libres identiques pour les retirer, et enchaîne les paires pour repousser la mer.', unite='points', c='#2fc4bd', pos='50%', plafond=39000, lire="() => num(json('playzo.estran').record)", nouveau=True),
  dict(id='lareussite', nom='Solitaire', cat='reflexion', genre='Cartes à ranger', desc='Touche une carte pour la placer, et monte les quatre couleurs de l’As au Roi.', unite='points', c='#e7c67c', pos='50%', plafond=2000, lire="() => num(json('playzo.lareussite').record)", nouveau=True),
  dict(id='belote', nom='Belote', cat='societe', genre='Cartes, en équipe', desc='Annonce la couleur et fais tes plis avec ton partenaire.', unite='victoires', c='#2fa36b', pos='50%', plafond=5000, lire="() => num(json('playzo.belote').record)", nouveau=True),
  dict(id='tarot', nom='Tarot', cat='societe', genre='Cartes, à quatre', desc='Enchéris, fais ton écart et tiens ton contrat.', unite='victoires', c='#9d6bd6', pos='50%', plafond=5000, lire="() => num(json('playzo.tarot').record)", nouveau=True),
  dict(id='rami', nom='Rami', cat='societe', genre='Cartes à combiner', desc='Pose tes suites et tes brelans pour vider ta main.', unite='victoires', c='#e8536a', pos='50%', plafond=5000, lire="() => num(json('playzo.rami').record)", nouveau=True),
  dict(id='president', nom='Président', cat='societe', genre='Cartes, chacun pour soi', desc='Débarrasse-toi de tes cartes le premier et prends la place du chef.', unite='victoires', c='#ffb020', pos='50%', plafond=5000, lire="() => num(json('playzo.president').record)", nouveau=True),
  dict(id='yams', nom='Yam’s', cat='societe', genre='Dés', desc='Cinq dés, trois lancers : remplis ta grille au mieux.', unite='points (meilleure grille)', c='#ff7a59', pos='50%', plafond=375, lire="() => num(json('playzo.yams').record)", nouveau=True),
  dict(id='dames', nom='Dames', cat='societe', genre='Plateau', desc='Prends tous les pions de l’ordinateur.', unite='victoires', c='#c98a4b', pos='50%', plafond=5000, lire="() => num(json('playzo.dames').record)", nouveau=True),
  dict(id='morpion', nom='Morpion', cat='societe', genre='Plateau', desc='Tiens le match nul : l’ordinateur ne laisse rien passer.', unite='matchs nuls', c='#5aa9ff', pos='50%', plafond=5000, lire="() => num(json('playzo.morpion').record)", nouveau=True),
  dict(id='alignes', nom='4 en Ligne', cat='societe', genre='Plateau', desc='Fais tomber tes jetons et aligne-en quatre.', unite='victoires', c='#4d63ff', pos='50%', plafond=5000, lire="() => num(json('playzo.alignes').record)", nouveau=True),
  dict(id='petitbac', nom='Petit Bac', cat='societe', genre='Mots', desc='Une lettre, sept catégories : réponds plus vite que les robots.', unite='victoires', c='#35c6a5', pos='50%', plafond=5000, lire="() => num(json('playzo.petitbac').record)", nouveau=True),
  dict(id='chromo', nom='Une Seule !', cat='societe', genre='Cartes de couleurs', desc='Suis la couleur ou le chiffre et vide ta main avant les autres.', unite='victoires', c='#f0533a', pos='50%', plafond=5000, lire="() => num(json('playzo.chromo').record)", nouveau=True),
  dict(id='escalier', nom='Saute-Pile', cat='societe', genre='Cartes à empiler', desc='Monte les piles de 1 à 12 et vide la tienne en premier.', unite='victoires', c='#3f8cff', pos='50%', plafond=5000, lire="() => num(json('playzo.escalier').record)", nouveau=True),
  dict(id='plusbas', nom='Ciel Caché', cat='societe', genre='Cartes cachées', desc='Retourne, échange et finis avec le plus petit total.', unite='victoires', c='#d6a53c', pos='50%', plafond=5000, lire="() => num(json('playzo.plusbas').record)", nouveau=True),
  dict(id='troistours', nom='Temps Écoulé', cat='societe', genre='Devinettes', desc='Devine les personnages en trois manches, contre la montre.', unite='victoires', c='#ff6fa5', pos='50%', plafond=5000, lire="() => num(json('playzo.troistours').record)", nouveau=True),
  dict(id='gloup', nom='Gloup', cat='action', genre='Trou gourmand', desc='Glisse ton doigt pour guider le trou : avale plus petit que toi, grossis et finis premier en 2 minutes.', unite='points', c='#7cc25a', pos='50%', plafond=25000, lire="() => num(json('playzo.gloup').record)", nouveau=True),
  dict(id='gouache', nom='Gouache', cat='action', genre='Conquête à la peinture', desc='Glisse le doigt pour sortir de ta couleur, puis reviens : la boucle est à toi. Ne laisse pas couper ta trace.', unite='% de la toile', c='#f4452f', pos='50%', plafond=100, lire="() => num(json('playzo.gouache').record)", nouveau=True),
  dict(id='enretard', nom='En retard !', cat='action', genre='Course à vélo', desc='Glisse pour changer de voie, sauter ou te baisser, ramasse des lettres et vise les boîtes aux lettres.', unite='mètres', c='#ffc62b', pos='50%', plafond=40000, lire="() => num(json('playzo.enretard').record)", nouveau=True),
  dict(id='coincoin', nom='Coin-Coin', cat='action', genre='Traversée', desc='Touche pour avancer, glisse pour aller de côté, et récupère les canetons pour multiplier tes points.', unite='cases franchies', c='#ff8a1f', pos='50%', plafond=999, lire="() => num(json('playzo.coin-coin').record)", nouveau=True),
  dict(id='sablefort', nom='Sable Fort', cat='action', genre='Casse-briques', desc='Glisse le doigt pour renvoyer le ballon et démolir les châteaux de sable, puis attrape les pouvoirs.', unite='points', c='#2aa9c4', pos='50%', plafond=1000000, lire="() => num(json('playzo.sablefort').record)", nouveau=True),
  dict(id='letroquet', nom='Le Troquet', cat='action', genre='Billard', desc='Glisse pour viser, tire la queue vers le bas puis lâche : rentre tes billes, puis la noire.', unite='victoires', c='#2a77b0', pos='50%', plafond=10000, lire="() => num(json('playzo.letroquet').record)"),
  dict(id='grandgalop', nom='Grand Galop', cat='reflexion', genre='Petits chevaux', desc='Touche le dé, puis un cheval qui brille, et ramène toute ton écurie au manège.', unite='victoires', c='#c8372d', pos='50%', plafond=9999, lire="() => num(json('playzo.grandgalop').record)"),
  dict(id='deneige', nom='Déneige', cat='reflexion', genre='Chasse-neige', desc='Glisse le doigt : le chasse-neige file jusqu’au mur. Dégage toutes les rues.', unite='niveaux réussis', c='#3a5bb8', pos='50%', plafond=100, lire="() => num(json('playzo.deneige').record)"),
  dict(id='lacueillette', nom='La Cueillette', cat='reflexion', genre='Démineur aux champignons', desc='Cueille les feuilles, lis les chiffres et marque les champignons vénéneux d’un appui long.', unite='points', c='#d98a1f', pos='50%', plafond=4570, lire="() => num(json('playzo.lacueillette').record)"),
  dict(id='jardindesneuf', nom='Jardin des Neuf', cat='reflexion', genre='Sudoku', desc='Remplis lignes, colonnes et carrés avec les chiffres de 1 à 9 et fais fleurir le jardin.', unite='points', c='#6e8f45', pos='50%', plafond=5000000, lire="() => num(json('playzo.jardindesneuf').record)"),
  dict(id='chatsperches', nom='Chats Perchés', cat='reflexion', genre='Logique sur les toits', desc='Un chat par ligne, par colonne et par couleur, sans que deux chats se touchent.', unite='niveaux réussis', c='#e8743b', pos='50%', plafond=150, lire="() => num(json('playzo.chatsperches').record)"),
  dict(id='tousabord', nom='Tous à Bord', cat='reflexion', genre='Gare routière', desc='Fais monter les voyageurs dans le bus de leur couleur sans remplir le banc.', unite='niveaux réussis', c='#1f9fc4', pos='50%', plafond=100, lire="() => num(json('playzo.tousabord').record)"),
  dict(id='porteaporte', nom='Porte à Porte', cat='reflexion', genre='Blocs à sortir', desc='Fais glisser chaque bloc jusqu’à la porte de sa couleur avant la fin du temps.', unite='niveaux réussis', c='#b8772f', pos='50%', plafond=100, lire="() => num(json('playzo.porteaporte').record)"),
  dict(id='demontage', nom='Démontage', cat='reflexion', genre='Vis et plaques', desc='Dévisse les vis libres et remplis les boîtes de leur couleur.', unite='niveaux réussis', c='#2f8f63', pos='50%', plafond=100, lire="() => num(json('playzo.demontage').record)"),
  dict(id='triomarche', nom='Trio du Marché', cat='reflexion', genre='Tuiles par trois', desc='Réunis trois tuiles pareilles sans remplir les 7 cases du panier.', unite='niveaux réussis', c='#8a5fc0', pos='50%', plafond=100, lire="() => num(json('playzo.triomarche').record)"),
  dict(id='fromage', nom='La Course au Fromage', cat='action', genre='Labyrinthe', desc='Ramasse toutes les miettes sans te faire attraper ; le gros fromage fait fuir les chats.', unite='points', c='#d98a1f', pos='50%', plafond=500000, lire="() => num(json('playzo.fromage').record)"),
  dict(id='pluieetoiles', nom='Pluie d’Étoiles', cat='action', genre='Tir spatial', desc='Pilote la fusée au doigt, ramasse les étoiles et bats le boss toutes les 5 vagues.', unite='points', c='#7a4fd0', pos='50%', plafond=3000000, lire="() => num(json('playzo.pluieetoiles').record)"),
  dict(id='flipper', nom='Le Flipper Forain', cat='action', genre='Flipper', desc='Tire le lanceur, puis touche à gauche ou à droite pour les batteurs.', unite='points', c='#c8374a', pos='50%', plafond=50000000, lire="() => num(json('playzo.flipper').record)"),
  dict(id='gratteciel', nom='Gratte-Ciel', cat='action', genre='Tour à empiler', desc='Touche pour poser l’étage qui va et vient : ce qui dépasse est coupé.', unite='étages', c='#c96a7e', pos='50%', plafond=1000, lire="() => num(json('playzo.gratteciel').record)"),
  dict(id='touches', nom='Touches Magiques', cat='action', genre='Piano en rythme', desc='Touche chaque tuile quand elle arrive, et garde le doigt sur les notes longues.', unite='points', c='#8e2a4a', pos='50%', plafond=2000000, lire="() => num(json('playzo.touches').record)"),
  dict(id='quilledor', nom='La Quille d’Or', cat='action', genre='Bowling', desc='Place la boule, lance-la vers le haut et courbe ton geste pour lui donner de l’effet.', unite='points', c='#b0359a', pos='50%', plafond=300, lire="() => num(json('playzo.quilledor').record)"),
  dict(id='lignedefond', nom='Ligne de Fond', cat='action', genre='Pêche', desc='Descends la ligne en évitant les poissons, puis remonte en en accrochant le plus possible.', unite='mètres', c='#1f7c86', pos='50%', plafond=1000, lire="() => num(json('playzo.lignedefond').record)"),
  dict(id='cahincaha', nom='Cahin-Caha', cat='action', genre='Conduite, en paysage', desc='Accélère et freine sur les collines sans te retourner, et ramasse les bidons.', unite='mètres', c='#b93b24', pos='50%', plafond=20000, lire="() => num(json('playzo.cahincaha').record)"),
  dict(id='ileauxtrous', nom='L’Île aux Trous', cat='action', genre='Mini-golf', desc='Tire en arrière puis lâche : fais rebondir la balle jusqu’au trou en peu de coups.', unite='étoiles', c='#4f9a43', pos='50%', plafond=108, lire="() => num(json('playzo.ileauxtrous').record)"),
  dict(id='patinoire', nom='La Patinoire', cat='action', genre='Hockey sur table', desc='Glisse ton maillet et envoie le palet dans le but d’en face : le premier à 7 buts gagne.', unite='victoires', c='#3a86b8', pos='50%', plafond=5000, lire="() => num(json('playzo.patinoire').record)"),
]

# Les familles : le rangement affiché sur le site (« cat » sert seulement aux missions).
FAMILLES = {'arcade':'lame glow gloup gouache sablefort letroquet fromage pluieetoiles flipper gratteciel touches quilledor lignedefond ileauxtrous patinoire', 'course':'zephyr voltige zenith enretard coincoin cahincaha',
  'puzzle':'verger miettes vitrail n2048 envol alambic sirops estran deneige lacueillette jardindesneuf chatsperches tousabord porteaporte demontage triomarche',
  'cartes':'lareussite belote tarot rami president chromo escalier plusbas', 'societe':'grandgalop yams dames morpion alignes petitbac troistours'}
RECENTS = ['patinoire', 'ileauxtrous', 'cahincaha', 'lignedefond', 'quilledor']   # étiquette « Nouveau », du plus récent au moins récent
for j in JEUX:
    j['fam'] = next((f for f, l in FAMILLES.items() if j['id'] in l.split()), None)
    assert j['fam'], 'sans famille : ' + j['id']
    j['nouveau'] = j['id'] in RECENTS

ids = [j['id'] for j in JEUX]
assert len(set(ids)) == len(ids), 'identifiant en double'
for j in JEUX:
    assert re.fullmatch(r'[a-z0-9_]+', j['id']) and j['cat'] in ('action', 'reflexion', 'societe'), j['id']
    for f in (f"jeux/{j['id']}/index.html", f"img/{j['id']}.webp", f"img/{j['id']}-h.webp"):
        assert os.path.exists(f), 'il manque ' + f
champs = lambda j: ', '.join(f"{k}:{json.dumps(j.get(k, False), ensure_ascii=False)}" for k in ('nom','cat','genre','desc','unite','c','pos','paysage','nouveau','fam'))
open('jeux.js', 'w').write('// Écrit par jeux.py : ne pas modifier à la main.\nconst JEUX = {\n' +
    ''.join(f"  {j['id']}: {{ {champs(j)}, lire:{j['lire']} }},\n" for j in JEUX) + '};\n')
valeurs = ',\n'.join(f" ('{j['id']}',{j['plafond']},'{j['cat']}',{n})" for n, j in enumerate(JEUX))
bloc = 'insert into public.jeux (id, plafond, cat, ordre) values\n' + valeurs + '\non conflict (id) do update set plafond = excluded.plafond, cat = excluded.cat, ordre = excluded.ordre;\n'
open('supabase/jeux.sql', 'w').write('-- À coller dans Supabase après avoir ajouté un jeu. Écrit par jeux.py.\n' + bloc)
s, k = re.subn(r'insert into public\.jeux .*?;\n', lambda m: bloc, open('supabase/schema.sql').read(), flags=re.S)
assert k == 1
open('supabase/schema.sql', 'w').write(s)
print(len(JEUX), 'jeux')
