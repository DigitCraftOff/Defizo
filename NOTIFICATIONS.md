# Notifications sur téléphone

La cloche et la page Notifications marchent dès que `supabase/maj-notifs.sql` est passé.
Les notifications quand Défizo est fermé demandent les trois réglages ci-dessous.
Les clés se tapent uniquement dans Vercel et Supabase : jamais dans le code, sur GitHub ou dans une conversation.

## 1. Fabriquer les clés
Ouvrir `cles-notifications.html` (envoyé à part, à garder hors de GitHub) dans un navigateur.

## 2. Vercel > Settings > Environment Variables
- `VAPID_PUBLIC`, `VAPID_PRIVATE`, `PUSH_SECRET` : les trois valeurs de la page
- `SUPABASE_URL` : https://qhebiftctgzlmeisokmh.supabase.co
- `SUPABASE_SERVICE_KEY` : Supabase > Project Settings > API keys > clé « secret » (ou « service_role »)

Puis Deployments > menu du dernier déploiement > Redeploy.

## 3. Supabase > Integrations > Database Webhooks
Activer si demandé, puis « Create a new hook » :
- Name : `notifications_push`
- Table : `public.notifications`
- Events : Insert et Update
- Type : HTTP Request, méthode POST
- URL : https://playzo-gamma.vercel.app/api/push
- HTTP Headers : garder Content-type, ajouter `x-playzo-secret` avec la valeur de PUSH_SECRET

## 4. Essayer
Sur le téléphone : page Notifications (la cloche) > Activer. Sur iPhone, ajouter d'abord Défizo à l'écran d'accueil.
Demander à un autre compte d'envoyer un message.
