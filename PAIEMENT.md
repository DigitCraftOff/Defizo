# Ouvrir le paiement par carte

Vendus : uniquement des articles décoratifs (packs et avatars). Aucun jeton, aucun avantage de jeu. S’y ajoute le pass de saison (récompenses et jetons gagnés en montant les paliers).


## 1. Avant tout (démarches)
- Activité déclarée qui permet de vendre (ton entreprise individuelle : vérifie que le code d'activité couvre la vente de contenus numériques).
- Adhérer à un **médiateur de la consommation** (obligatoire pour vendre à des particuliers, payant).
- Savoir si tu es en franchise de TVA.
- **Vercel Pro** (environ 20 $ par mois) : l'offre gratuite Hobby est réservée à un usage non commercial.
- Faire relire `cgv.html` et `conditions.html` par un juriste.

## 2. Stripe, en mode test
1. Créer le compte sur stripe.com et rester en mode test.
2. Vercel > Settings > Environment Variables : `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` (clé service_role),
   `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `SITE_URL` (avec https://). Puis redéployer.
   Ces valeurs vont **uniquement dans Vercel** : jamais sur GitHub, jamais dans une conversation.
3. Stripe > Développeurs > Webhooks : adresse `https://ton-site/api/stripe-webhook`, événements
   `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded`.
4. Stripe > Paramètres > E-mails aux clients : activer l'envoi des reçus et des factures payées.
5. Supabase > SQL Editor : `supabase/maj-paiement.sql`.

## 3. Ouvrir
Dans `config.js` : `paiement: true`, `mediateur: { nom, site, adresse }`, `tva: "…"`.
Tester avec la carte 4242 4242 4242 4242 (date future, 3 chiffres au choix) : l'article arrive, l'e-mail part,
l'achat apparaît dans Profil. Rembourser ensuite dans Stripe : l'article doit disparaître.
En mode test, Stripe n'envoie pas forcément les e-mails : le vérifier avec le premier achat réel.
Passer aux clés réelles seulement après.

## Frais à prévoir
Stripe : 1,5 % + 0,25 € par carte européenne standard (plus pour les cartes premium ou hors Europe),
et 0,4 % pour la facture automatique. Un remboursement ne rend pas les frais.
