# Activer la connexion (Google, Discord, Apple, e-mail)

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

## 4. Apple (payant : Apple Developer Program, environ 99 €/an)
1. developer.apple.com : un App ID avec « Sign in with Apple », puis un Services ID relié à cet App ID,
   avec le domaine VOTRE-PROJET.supabase.co et la Callback URL.
2. Keys : créer une clé « Sign in with Apple », télécharger le fichier .p8 (une seule fois possible).
3. Générer le secret avec l'outil de la page Supabase « Login with Apple », puis le coller avec le
   Services ID dans Providers > Apple.
4. **Ce secret expire au bout de 6 mois** : mettre un rappel pour le refaire.

## 5. E-mail
L'envoi fourni par Supabase n'écrit qu'aux membres de votre équipe (2 messages par heure).
Pour le public : un nom de domaine et un SMTP (Brevo, Resend…) dans Authentication > Emails > SMTP Settings.
Ensuite seulement, on peut modifier le modèle d'e-mail et y ajouter `Code : {{ .Token }}`.

Guides officiels : https://supabase.com/docs/guides/auth/social-login
