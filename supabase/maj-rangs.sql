-- Défizo : rangs dans les clans (Vétéran, Membre, Recrue) sous le chef et les sous-chefs.
-- À passer après maj-invitations.sql. Peut être relancé.
begin;
-- Les membres déjà là restent « membre » ; les prochains arrivent « recrue ».
alter table public.clan_membres add column if not exists rang text not null default 'membre' check (rang in ('ancien','membre','recrue'));
alter table public.clan_membres alter column rang set default 'recrue';

create or replace function public.rangs_clan() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(p.pseudo, k.rang), '{}')
  from clan_membres m join clan_membres k on k.clan = m.clan join profils p on p.id = k.joueur where m.joueur = auth.uid()
$$;

create or replace function public.nommer_rang(p_pseudo text, p_rang text) returns void
language plpgsql security definer set search_path = public as $$
declare m clan_membres%rowtype; x clan_membres%rowtype; cible uuid := id_de(p_pseudo); nom_rang text; nom_clan text;
begin
  select * into m from clan_membres where joueur = auth.uid();
  if not found or m.role = 'membre' then raise exception 'réservé au chef et aux sous-chefs'; end if;
  if p_rang is null or p_rang not in ('ancien','membre','recrue') then raise exception 'rang inconnu'; end if;
  select * into x from clan_membres where joueur = cible and clan = m.clan for update;
  if not found or cible = auth.uid() then raise exception 'ce joueur n’est pas dans ton clan'; end if;
  if x.role = 'chef' or (m.role = 'adjoint' and x.role <> 'membre') then raise exception 'tu ne peux pas faire ça'; end if;
  if x.role = 'membre' and x.rang = p_rang then return; end if;
  update clan_membres set role = 'membre', rang = p_rang where joueur = cible;
  nom_rang := case p_rang when 'ancien' then 'vétéran' when 'membre' then 'membre' else 'recrue' end;
  select nom into nom_clan from clans where id = m.clan;
  insert into messages(clan, par, texte, systeme) values (m.clan, cible, 'est maintenant ' || nom_rang, true);
  perform notifier(cible, 'clan', 'rang:' || m.clan, 'Ton rang a changé', 'Tu es maintenant ' || nom_rang || ' chez ' || nom_clan || '.', 'clan.html#membres');
end $$;

-- Dans un clan sur demande, les vétérans peuvent aussi inviter.
create or replace function public.peut_inviter(p uuid) returns bigint
language sql stable security definer set search_path = public as $$
  select m.clan from clan_membres m join clans c on c.id = m.clan where m.joueur = p and (c.ouvert or m.role <> 'membre' or m.rang = 'ancien')
$$;

revoke execute on function public.rangs_clan(), public.nommer_rang(text,text), public.peut_inviter(uuid) from public, anon, authenticated;
grant execute on function public.rangs_clan(), public.nommer_rang(text,text) to authenticated;
commit;
