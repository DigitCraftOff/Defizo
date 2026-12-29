# Playzo

Plateforme de jeux : 37 jeux, comptes (Google, Discord), amis, classement par jeu et classement général.
Site statique, deux petites fonctions pour le paiement (`api/`) + Supabase pour les comptes et la base.

## Essayer en local
    python3 -m http.server 8000     puis http://localhost:8000
Sans configuration : mode essai. XP, éclairs, boutique et classements fonctionnent, sur l'appareil seulement.

## Mise en ligne
1. **Supabase** : créer un projet (région Europe). SQL Editor > coller `supabase/schema.sql` > Run.
   Puis, dans cet ordre : `maj-amis-tournoi.sql`, `maj-moderation.sql`, `maj-personnage.sql`, `maj-accueil.sql`, `maj-social.sql`, `maj-parrainage.sql`, `maj-amis-plus.sql` (dossier `supabase/`).
2. **config.js** : mettre l'URL du projet et la clé publique « anon » / « publishable »
   (Project Settings > API). Jamais la clé « service_role ».
3. **Vercel** : importer le dossier (ou `npx vercel --prod`). Framework : « Other », aucune commande de build.
4. **Supabase > Authentication > URL Configuration** : Site URL = l'adresse du site ;
   ajouter `https://ton-site/compte.html` aux Redirect URLs.
5. Connexion Google et Discord : voir `CONNEXION.md`.

## Ce que comptent les classements
- Par jeu : le record du jeu, lu sur l'appareil après la partie.
- Général : le temps joué (page visible et au moins un geste dans les 45 dernières secondes).

## Progression
- 10 XP et 2 jetons par minute jouée, doublés tant qu'il reste des éclairs (50 max, +1 toutes les 10 min).
- +30 XP à la première minute du jour sur chaque jeu ; +50 XP pour un record.
- Niveau n à partir de 100 × (n-1)² XP ; +100 jetons par niveau, et des objets offerts à certains niveaux.
- Cadeau du jour (50 à 110 jetons sur 7 jours), 3 missions par jour (+ coffre si les 3), 2 missions par semaine.
- Boutique : modifier `catalogue.py` puis `python3 catalogue.py` (met à jour `catalogue.js` et `schema.sql`).

## Paiement par carte (désactivé par défaut)
Seuls des articles décoratifs sont vendus. Aucun jeton ni avantage de jeu.

**Avant d'activer** : avoir un statut qui permet de vendre (micro-entreprise par exemple), compléter et faire
relire `conditions.html` (éditeur, médiateur de la consommation, confidentialité), vérifier l'obligation de
bouton de rétractation en ligne (juin 2026) et l'envoi d'une confirmation d'achat par e-mail, prévoir la
protection des mineurs.

1. Stripe : créer le compte, rester en **mode test**.
2. Vercel > Environment Variables : `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` (clé service_role, ici seulement),
   `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `SITE_URL` (avec https://).
3. Stripe > Webhooks : `https://ton-site/api/stripe-webhook`, événements `checkout.session.completed`
   et `checkout.session.async_payment_succeeded`.
4. `config.js` : `paiement: true`. Tester avec la carte 4242 4242 4242 4242.
5. Passer aux clés réelles seulement ensuite. Un remboursement dans Stripe ne retire pas l'article tout seul.

## Limites à connaître
- Les scores viennent du navigateur : un joueur motivé peut tricher. La base plafonne les valeurs
  et le temps compté, sans plus. Pour un classement avec enjeu, il faudra valider les parties côté serveur.
- Les records déjà présents sur un appareil sont attribués au premier compte qui s'y connecte.

## Ajouter un jeu
1. Dossier `jeux/<id>/index.html`.
2. Ses deux images : `img/<id>.webp` (vignette) et `img/<id>-h.webp` (bandeau), tirées de vraies captures.
3. Une fiche dans `jeux.py`, puis `python3 jeux.py && python3 build.py`.
4. Si le site est déjà en ligne : coller `supabase/jeux.sql` dans l'éditeur SQL de Supabase.

Accueil, classements, profil, missions, jeu du jour et mode essai suivent tout seuls.
Un jeu en ligne ne doit pas dépendre de Claude (`window.claude`) : il ne marcherait pas sur le site.

## À prévoir avant d'ouvrir au public
Mentions légales et politique de confidentialité (e-mails collectés : RGPD), modération des pseudos.

## Anti-triche

Un score trop haut pour le temps joué est mis de côté. Dans Supabase, SQL Editor :

    select * from a_verifier;
    select valider_score('Pseudo', 'jeu');     -- il entre au classement
    select refuser_score('Pseudo', 'jeu');     -- il est jeté
    select suspendre_joueur('Pseudo');         -- efface ses scores et l'écarte
    select reintegrer_joueur('Pseudo');

Les seuils sont dans la table `regles_jeux` (score permis = base + par_seconde x secondes jouées).
