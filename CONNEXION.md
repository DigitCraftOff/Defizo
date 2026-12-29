# Activer la connexion (Google, Discord)

Le code est prêt. Un bouton apparaît tout seul sur la page Profil dès que le service est activé dans Supabase.
Les clés secrètes se collent dans Supabase, jamais dans le code ni sur GitHub.

## 1. Supabase (obligatoire, une seule fois)
1. supabase.com > New project (région Europe).
2. SQL Editor > coller `supabase/schema.sql` > Run.
3. Project Settings > API : copier l'URL du projet et la clé « publishable » (ou « anon ») dans `config.js`.
4. Authentication > URL Configuration : Site URL = https://playzo-gamma.vercel.app
   et ajouter https://playzo-gamma.vercel.app/compte.html aux Redirect URLs.
5. Authentication > Sign In / Providers : noter la « Callback URL »
   (https://VOTRE-PROJET.supabase.co/auth/v1/callback). Elle sert aux étapes suivantes.

## 2. Google (gratuit)
1. console.cloud.google.com > nouveau projet > Google Auth Platform : nom de l'appli, e-mail de contact,
   audience « External ».
2. Clients > Create client > Web application.
   Authorized JavaScript origins : https://playzo-gamma.vercel.app
   Authorized redirect URIs : la Callback URL.
3. Coller Client ID et Client Secret dans Supabase > Providers > Google > activer.
4. Audience > Publish app (sinon seuls les comptes de test peuvent se connecter).

## 3. Discord (gratuit)
1. discord.com/developers/applications > New Application.
2. OAuth2 > Redirects : ajouter la Callback URL.
3. Coller Client ID et Client Secret dans Supabase > Providers > Discord > activer.

## 4. Couper l'e-mail
Le site ne propose plus que Google et Discord. Dans Supabase > Authentication > Sign In / Providers, désactiver « Email ».
