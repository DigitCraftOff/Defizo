-- Défizo : inviter ses amis dans son clan. À passer après maj-notifs.sql. Peut être relancé.
begin;
create table if not exists public.clan_invitations (
  clan bigint not null references public.clans(id) on delete cascade,
  joueur uuid not null references public.profils(id) on delete cascade,
  de uuid not null references public.profils(id) on delete cascade,
  quand timestamptz not null default now(),
  primary key (clan, joueur));
alter table public.clan_invitations enable row level security;

-- Clan ouvert : tout membre peut inviter. Clan sur demande : le chef et les adjoints.
create or replace function public.peut_inviter(p uuid) returns bigint
language sql stable security definer set search_path = public as $$
  select m.clan from clan_membres m join clans c on c.id = m.clan where m.joueur = p and (c.ouvert or m.role <> 'membre')
$$;

create or replace function public.amis_a_inviter() returns jsonb
language sql stable security definer set search_path = public as $$
  select case when peut_inviter(auth.uid()) is null then null else
    coalesce((select jsonb_agg(jsonb_build_object('pseudo', p.pseudo,
        'etat', case when m.clan = peut_inviter(auth.uid()) then 'membre' when i.joueur is not null then 'invite' when m.clan is not null then 'ailleurs' else 'libre' end) order by p.pseudo)
      from amis a join profils p on p.id = a.ami
      left join clan_membres m on m.joueur = p.id
      left join clan_invitations i on i.joueur = p.id and i.clan = peut_inviter(auth.uid())
      where a.joueur = auth.uid() and sont_amis(a.joueur, a.ami)), '[]') end
$$;

create or replace function public.inviter_clan(p_pseudo text) returns void
language plpgsql security definer set search_path = public as $$
declare moi uuid := auth.uid(); c bigint := peut_inviter(auth.uid()); cible uuid; nom_clan text;
begin
  if c is null then raise exception 'seuls le chef et les adjoints invitent dans ce clan'; end if;
  if exists (select 1 from suspendus where joueur = moi) then raise exception 'compte suspendu'; end if;
  select id into cible from profils where lower(pseudo) = lower(btrim(p_pseudo));
  if cible is null or not sont_amis(moi, cible) then raise exception 'invite seulement tes amis'; end if;
  if exists (select 1 from clan_membres where joueur = cible and clan = c) then raise exception 'ce joueur est déjà dans le clan'; end if;
  -- Une exclusion récente ne peut être levée que par le chef ou un adjoint.
  if exists (select 1 from clan_exclus where clan = c and joueur = cible and jusque > now())
     and not exists (select 1 from clan_membres where joueur = moi and role <> 'membre') then raise exception 'ce joueur a été retiré du clan récemment'; end if;
  if (select count(*) from clan_invitations where de = moi and quand > now() - interval '1 day') >= 30 then raise exception 'trop d’invitations aujourd’hui'; end if;
  insert into clan_invitations(clan, joueur, de) values (c, cible, moi) on conflict do nothing;
  if found then
    select nom into nom_clan from clans where id = c;
    perform notifier(cible, 'clan', 'invclan:' || c, 'Invitation de clan', pseudo_de(moi) || ' t’invite chez ' || nom_clan || '.', 'clan.html');
  end if;
end $$;

create or replace function public.mes_invitations_clan() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'nom', c.nom, 'sigle', c.sigle, 'embleme', c.embleme, 'couleur', c.couleur, 'de', p.pseudo,
      'niveau', niveau_clan(c.points), 'membres', (select count(*) from clan_membres where clan = c.id)) order by i.quand desc), '[]')
  from clan_invitations i join clans c on c.id = i.clan join profils p on p.id = i.de where i.joueur = auth.uid()
$$;

create or replace function public.repondre_invitation_clan(p_clan bigint, p_oui boolean) returns void
language plpgsql security definer set search_path = public as $$
declare moi uuid := auth.uid();
begin
  if not exists (select 1 from clan_invitations where clan = p_clan and joueur = moi) then raise exception 'cette invitation n’existe plus'; end if;
  if p_oui then
    if exists (select 1 from suspendus where joueur = moi) then raise exception 'compte suspendu'; end if;
    if exists (select 1 from clan_membres where joueur = moi) then raise exception 'quitte d’abord ton clan'; end if;
    delete from clan_exclus where clan = p_clan and joueur = moi;
    perform entrer(p_clan, moi);
    delete from clan_invitations where joueur = moi;
  else
    delete from clan_invitations where clan = p_clan and joueur = moi;
  end if;
end $$;

-- Une exclusion annule les invitations déjà envoyées à ce joueur par le clan.
create or replace function public.oublier_invitation() returns trigger language plpgsql security definer set search_path = public as $$
begin delete from clan_invitations where clan = new.clan and joueur = new.joueur; return new; end $$;
drop trigger if exists exclu_sans_invitation on public.clan_exclus;
create trigger exclu_sans_invitation after insert or update on public.clan_exclus for each row execute function public.oublier_invitation();

revoke execute on function public.peut_inviter(uuid), public.amis_a_inviter(), public.inviter_clan(text), public.mes_invitations_clan(),
  public.repondre_invitation_clan(bigint,boolean), public.oublier_invitation() from public, anon, authenticated;
grant execute on function public.amis_a_inviter(), public.inviter_clan(text), public.mes_invitations_clan(), public.repondre_invitation_clan(bigint,boolean) to authenticated;
commit;
