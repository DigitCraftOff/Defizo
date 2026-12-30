-- Défizo : le chat général, ouvert à tous les joueurs qui ont un compte.
-- À coller en une fois dans Supabase > SQL Editor, après les autres mises à jour. Peut être relancé sans risque.
-- (Si maj-clans.sql est relancé un jour, relancer ce fichier ensuite.)
alter table public.messages add column if not exists general boolean not null default false;
alter table public.messages drop constraint if exists messages_check;
alter table public.messages add constraint messages_check check (
  case when general then clan is null and a is null else (clan is null) <> (a is null) end);
create index if not exists messages_general on public.messages (id) where general;

create or replace function public.envoyer_general(p_texte text) returns void
language plpgsql security definer set search_path = public as $$
declare moi uuid := auth.uid(); t text := btrim(regexp_replace(coalesce(p_texte, ''), '\s+', ' ', 'g'));
begin
  if not exists (select 1 from profils where id = moi) then raise exception 'pseudo requis'; end if;
  if exists (select 1 from suspendus where joueur = moi) then raise exception 'compte suspendu'; end if;
  if t = '' then raise exception 'message vide'; end if;
  if length(t) > 200 then raise exception 'message trop long (200 caractères au plus)'; end if;
  if t ~* '(https?:|www\.|[a-z0-9-]+\.(com|fr|net|org|gg|io|me|ly|be|tv)\M)' then raise exception 'les liens ne sont pas autorisés'; end if;
  -- des mineurs peuvent lire : pas de coordonnées devant tout le monde
  if t ~ '([0-9][ ./-]*){8,}' or t ~* '[a-z0-9._-]+(@| @ )[a-z0-9-]+' then raise exception 'ne partage pas de numéro ni d’adresse ici'; end if;
  if (select count(*) from messages where par = moi and general and quand > now() - interval '5 seconds') >= 1 then raise exception 'doucement, attends quelques secondes'; end if;
  if (select count(*) from messages where par = moi and general and quand > now() - interval '1 day') >= 150 then raise exception 'limite de messages atteinte pour aujourd’hui'; end if;
  if exists (select 1 from messages where par = moi and general and lower(texte) = lower(message_propre(t)) and quand > now() - interval '2 minutes') then raise exception 'tu viens déjà de l’écrire'; end if;
  insert into messages(par, texte, general) values (moi, message_propre(t), true);
  delete from messages where quand < now() - interval '30 days';
end $$;

create or replace function public.lire_general(p_nb int default 60) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'pseudo', p.pseudo, 'avatar', p.avatar, 'perso', p.perso, 'moi', x.par = auth.uid(),
      'texte', case when x.efface then null else x.texte end, 'systeme', false, 'quand', x.quand,
      'effacable', not x.efface and (x.par = auth.uid() or est_admin())) order by x.id), '[]')
  from (select * from messages m where m.general and auth.uid() is not null and not blocage_entre(auth.uid(), m.par)
        order by m.id desc limit least(greatest(coalesce(p_nb, 60), 1), 60)) x join profils p on p.id = x.par
$$;

create or replace function public.effacer_message(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  update messages m set efface = true where m.id = p_id and not m.systeme and (m.par = auth.uid()
    or (m.general and est_admin())
    or exists (select 1 from clan_membres k where k.joueur = auth.uid() and k.clan = m.clan and k.role <> 'membre'));
  if not found then raise exception 'tu ne peux pas effacer ce message'; end if;
end $$;

-- Trois signalements différents masquent le message.
create or replace function public.signaler_message(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
declare moi uuid := auth.uid();
begin
  if not exists (select 1 from messages m where m.id = p_id and m.par <> moi and not m.systeme and (m.general or m.a = moi
      or exists (select 1 from clan_membres k where k.joueur = moi and k.clan = m.clan))) then raise exception 'message introuvable'; end if;
  insert into messages_signales values (p_id, moi) on conflict do nothing;
  if (select count(*) from messages_signales where message = p_id) >= 3 then update messages set efface = true where id = p_id; end if;
end $$;

revoke execute on function public.envoyer_general(text), public.lire_general(int) from public, anon, authenticated;
grant execute on function public.envoyer_general(text), public.lire_general(int) to authenticated;

select 'OK' as chat_general;
