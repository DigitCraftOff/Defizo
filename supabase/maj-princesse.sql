-- Défizo : la tenue unique de la Princesse rose, donnée au seul joueur « matlmth ». Peut être relancé.
begin;
insert into public.objets values
 ('t_princesse','titre','Princesse de Défizo',0,1,'Princesse de Défizo',-3),
 ('d_princesse','cadre','Cadre de la Princesse',0,1,'princesse',-3),
 ('f_princesse','fond','Bannière de la Princesse',0,1,'princesse',-3),
 ('c_princesse','couleur','Rose de la Princesse',0,1,'#ff3f9e',-3),
 ('v_princesse','tenue','Robe de la Princesse',0,1,'princesse',-3),
 ('m_princesse','monture','Carrosse des cygnes',0,1,'princesse',-3),
 ('x_princesse','aura','Cœurs et papillons',0,1,'princesse',-3)
on conflict (id) do update set type = excluded.type, nom = excluded.nom, prix = excluded.prix, niveau = excluded.niveau, valeur = excluded.valeur, cents = excluded.cents;
do $$
declare k uuid;
begin
  select id into k from profils where lower(pseudo) = 'matlmth';
  if k is null then raise exception 'Aucun joueur au pseudo matlmth.'; end if;
  delete from possessions where objet like '%\_princesse' and joueur <> k;
  insert into possessions select k, id from objets where id like '%\_princesse' on conflict do nothing;
  update profils set titre = 'Princesse de Défizo', cadre = 'princesse', fond = 'princesse', couleur = '#ff3f9e',
    avatar = 'zo',
    perso = (coalesce(perso, '{}'::jsonb) - 'chapeau') || '{"tenue":"princesse","monture":"princesse","aura":"princesse"}'::jsonb
  where id = k;
end $$;
create or replace function public.statuts() returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'createur', (select coalesce(jsonb_agg(lower(p.pseudo)), '[]') from possessions o join profils p on p.id = o.joueur where o.objet = 't_createur'),
    'princesse', (select coalesce(jsonb_agg(lower(p.pseudo)), '[]') from possessions o join profils p on p.id = o.joueur where o.objet = 't_princesse'),
    'emeraude', (select coalesce(jsonb_agg(lower(p.pseudo)), '[]') from possessions o join profils p on p.id = o.joueur where o.objet = 't_emeraude'),
    'pass', (select coalesce(jsonb_agg(lower(p.pseudo)), '[]') from possessions o join profils p on p.id = o.joueur join saisons s on s.pass_objet = o.objet where aujourdhui() between s.debut and s.fin))
$$;
grant execute on function public.statuts() to anon, authenticated;
commit;
select case when count(*) = 7 then 'OK : la princesse est prête' else 'ERREUR' end as verification
  from public.possessions p join public.profils r on r.id = p.joueur where lower(r.pseudo) = 'matlmth' and p.objet like '%\_princesse';
