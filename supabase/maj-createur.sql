-- Défizo : la tenue unique du Créateur, donnée au seul joueur « Kiyataa ». Peut être relancé.
begin;
insert into public.objets values
 ('t_createur','titre','Créateur de Défizo',0,1,'Créateur de Défizo',-3),
 ('d_createur','cadre','Cadre du Créateur',0,1,'createur',-3),
 ('f_createur','fond','Bannière du Créateur',0,1,'createur',-3),
 ('c_createur','couleur','Rouge du Créateur',0,1,'#e3172f',-3),
 ('v_createur','tenue','Habit du Créateur',0,1,'createur',-3),
 ('m_createur','monture','Manette royale',0,1,'createur',-3),
 ('x_createur','aura','Signature Défizo',0,1,'createur',-3)
on conflict (id) do update set type = excluded.type, nom = excluded.nom, prix = excluded.prix, niveau = excluded.niveau, valeur = excluded.valeur, cents = excluded.cents;
do $$
declare k uuid;
begin
  select id into k from profils where lower(pseudo) = 'kiyataa';
  if k is null then raise exception 'Aucun joueur au pseudo Kiyataa.'; end if;
  -- personne d'autre ne doit l'avoir
  delete from possessions where objet like '%\_createur' and joueur <> k;
  insert into possessions select k, id from objets where id like '%\_createur' on conflict do nothing;
  update profils set titre = 'Créateur de Défizo', cadre = 'createur', fond = 'createur', couleur = '#e3172f',
    avatar = 'zo',
    perso = (coalesce(perso, '{}'::jsonb) - 'chapeau') || '{"tenue":"createur","monture":"createur","aura":"createur"}'::jsonb
  where id = k;
end $$;
-- Les noms à part : le créateur, et ceux qui ont le pass du mois en cours.
create or replace function public.statuts() returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'createur', (select coalesce(jsonb_agg(lower(p.pseudo)), '[]') from possessions o join profils p on p.id = o.joueur where o.objet = 't_createur'),
    'princesse', (select coalesce(jsonb_agg(lower(p.pseudo)), '[]') from possessions o join profils p on p.id = o.joueur where o.objet = 't_princesse'),
    'emeraude', (select coalesce(jsonb_agg(lower(p.pseudo)), '[]') from possessions o join profils p on p.id = o.joueur where o.objet = 't_emeraude'),
    'pass', (select coalesce(jsonb_agg(lower(p.pseudo)), '[]') from possessions o join profils p on p.id = o.joueur join saisons s on s.pass_objet = o.objet where aujourdhui() between s.debut and s.fin))
$$;
grant execute on function public.statuts() to anon, authenticated;
commit;
select case when count(*) = 7 then 'OK : la tenue du Créateur est à toi' else 'ERREUR' end as verification
  from public.possessions p join public.profils r on r.id = p.joueur where lower(r.pseudo) = 'kiyataa' and p.objet like '%\_createur';
