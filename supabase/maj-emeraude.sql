-- Défizo : la tenue unique du Guerrier d’émeraude, donnée au seul joueur « Opablya ». Peut être relancé.
begin;
insert into public.objets values
 ('t_emeraude','titre','Guerrier d’émeraude',0,1,'Guerrier d’émeraude',-3),
 ('d_emeraude','cadre','Cadre du Guerrier',0,1,'emeraude',-3),
 ('f_emeraude','fond','Bannière du Guerrier',0,1,'emeraude',-3),
 ('c_emeraude','couleur','Vert du Guerrier',0,1,'#18b45b',-3),
 ('v_emeraude','tenue','Armure d’émeraude',0,1,'emeraude',-3),
 ('m_emeraude','monture','Roc aux dragons',0,1,'emeraude',-3),
 ('x_emeraude','aura','Braises d’émeraude',0,1,'emeraude',-3)
on conflict (id) do update set type = excluded.type, nom = excluded.nom, prix = excluded.prix, niveau = excluded.niveau, valeur = excluded.valeur, cents = excluded.cents;
do $$
declare k uuid;
begin
  select id into k from profils where lower(pseudo) = 'opablya';
  if k is null then raise exception 'Aucun joueur au pseudo Opablya.'; end if;
  delete from possessions where objet like '%\_emeraude' and joueur <> k;
  insert into possessions select k, id from objets where id like '%\_emeraude' on conflict do nothing;
  update profils set titre = 'Guerrier d’émeraude', cadre = 'emeraude', fond = 'emeraude', couleur = '#18b45b',
    avatar = 'zo',
    perso = (coalesce(perso, '{}'::jsonb) - 'chapeau') || '{"tenue":"emeraude","monture":"emeraude","aura":"emeraude"}'::jsonb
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
select case when count(*) = 7 then 'OK : le guerrier est prêt' else 'ERREUR' end as verification
  from public.possessions p join public.profils r on r.id = p.joueur where lower(r.pseudo) = 'opablya' and p.objet like '%\_emeraude';
