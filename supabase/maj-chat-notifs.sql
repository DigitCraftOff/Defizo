-- Défizo : être prévenu des messages. À passer après maj-chat.sql. Peut être relancé sans risque.
begin;
-- Combien de messages du chat général depuis ma dernière lecture (affiché par une pastille, sans notification).
create or replace function public.general_etat(p_apres bigint default null) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'dernier', coalesce((select max(id) from messages where general), 0),
    'nb', case when p_apres is null or auth.uid() is null then 0 else (select count(*) from (
      select 1 from messages m where m.general and m.id > p_apres and not m.efface and m.par <> auth.uid()
        and not blocage_entre(auth.uid(), m.par) limit 100) x) end)
$$;

-- Dans le chat général, écrire @pseudo prévient la personne (3 au plus par message).
create or replace function public.n_mention() returns trigger
language plpgsql security definer set search_path = public as $$
declare de text := pseudo_de(new.par); k record;
begin
  for k in select p.id from profils p
      where p.id <> new.par and position('@' || lower(p.pseudo) in lower(new.texte)) > 0
        and lower(new.texte || ' ') ~ ('@' || regexp_replace(lower(p.pseudo), '([^[:alnum:]_ -])', '\\\1', 'g') || '($|[^[:alnum:]_-])')
        and not blocage_entre(new.par, p.id)
      limit 3 loop
    perform notifier(k.id, 'messages', 'mention', de || ' t’a cité dans le chat', left(new.texte, 90), 'chat.html');
  end loop;
  return new;
end $$;
drop trigger if exists notif_mention on public.messages;
create trigger notif_mention after insert on public.messages for each row when (new.general) execute function public.n_mention();

revoke execute on function public.general_etat(bigint), public.n_mention() from public, anon, authenticated;
grant execute on function public.general_etat(bigint) to authenticated;
commit;
select 'OK' as notifications_chat;
