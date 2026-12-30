-- Défizo : le clan fondateur « Légendes » (LGDS), chef Kiyataa. À passer après maj-notifs.sql. Peut être relancé.
begin;
-- La couronne est réservée au clan fondateur : seul ce fichier peut la poser, et elle reste.
create or replace function public.embleme_permis() returns trigger
language plpgsql security definer set search_path = public as $$
declare besoin int := case new.embleme when 'amis' then 2 when 'sac' then 3 when 'blason' then 4 else 1 end;
begin
  if tg_op = 'UPDATE' and old.embleme = 'couronne' then new.embleme := 'couronne'; return new; end if;
  if new.embleme = 'couronne' and auth.uid() is null then return new; end if;
  if new.embleme not in ('eclair','coupe','coeur','jeton','cible','cadeau','jeux','cartes','amis','sac','blason') then raise exception 'emblème inconnu'; end if;
  if niveau_clan(new.points) < besoin then raise exception 'emblème débloqué au niveau %', besoin; end if;
  return new;
end $$;

-- Pas d'annonce « demande acceptée » quand un membre est placé par ce fichier.
create or replace function public.n_membre() returns trigger language plpgsql security definer set search_path = public as $$
declare c clans%rowtype;
begin
  if auth.uid() is null then return new; end if;
  select * into c from clans where id = new.clan;
  if new.joueur is distinct from auth.uid() then
    perform notifier(new.joueur, 'clan', 'entree', 'Bienvenue chez ' || c.nom, 'Ta demande a été acceptée.', 'clan.html');
  elsif new.role <> 'chef' then
    perform notifier(c.chef, 'clan', 'arrivee:' || new.joueur, 'Nouveau membre', pseudo_de(new.joueur) || ' a rejoint ' || c.nom || '.', 'clan.html#membres');
  end if;
  return new;
end $$;

do $$
declare k uuid; c bigint; mien bigint;
begin
  select id into k from profils where lower(pseudo) = 'kiyataa';
  if k is null then raise exception 'Aucun joueur au pseudo Kiyataa : vérifie l’orthographe dans la page Profil.'; end if;
  select id into c from clans where lower(sigle) = 'lgds' or lower(nom) = lower('Légendes') limit 1;
  select clan into mien from clan_membres where joueur = k;
  if mien is not null and mien is distinct from c then raise exception 'Kiyataa est déjà dans un autre clan : quitte-le sur le site, puis relance.'; end if;
  if c is null then
    insert into clans(nom, sigle, embleme, couleur, description, ouvert, chef)
      values ('Légendes', 'LGDS', 'couronne', 7, 'Le clan fondateur de Défizo.', false, k) returning id into c;
  else
    update clans set embleme = 'couronne', couleur = 7, chef = k where id = c;
    update clan_membres set role = 'adjoint' where clan = c and role = 'chef' and joueur <> k;
  end if;
  insert into clan_membres(joueur, clan, role) values (k, c, 'chef') on conflict (joueur) do update set role = 'chef';
  delete from clan_demandes where joueur = k;
end $$;
commit;
