-- Playzo, mise à jour : paiement par carte (historique, preuve de l'accord, remboursement).
-- À passer après maj-amis-plus.sql. Peut être relancé sans risque.
begin;
alter table public.achats add column if not exists paiement text;          -- référence du paiement chez Stripe
alter table public.achats add column if not exists accord timestamptz;     -- quand la case de renonciation a été cochée
alter table public.achats add column if not exists rembourse timestamptz;
create index if not exists achats_paiement on public.achats (paiement);

-- Remboursements arrivés avant la livraison (Stripe ne garantit pas l'ordre des messages).
create table if not exists public.remboursements (paiement text primary key, quand timestamptz not null default now());
alter table public.remboursements enable row level security;

drop function if exists public.accorder(uuid,text,text,int);
drop function if exists public.accorder(uuid,text,text,int,text,timestamptz);
create function public.accorder(p_joueur uuid, p_objet text, p_ref text, p_cents int, p_paiement text default null, p_accord timestamptz default null)
returns boolean language plpgsql security definer set search_path = public as $$
declare o objets%rowtype; annule boolean;
begin
  select * into o from objets where id = p_objet and cents > 0;
  if not found or not exists (select 1 from profils where id = p_joueur) then raise exception 'achat impossible'; end if;
  annule := exists (select 1 from remboursements where paiement = p_paiement);
  insert into achats(ref, joueur, objet, cents, paiement, accord, rembourse)
    values (p_ref, p_joueur, p_objet, p_cents, p_paiement, p_accord, case when annule then now() end) on conflict (ref) do nothing;
  if not found or annule then return false; end if;
  insert into possessions
    select p_joueur, x from unnest(case when o.type = 'pack' then string_to_array(o.valeur, ',') else array[o.id] end) x
    on conflict do nothing;
  return true;
end $$;

-- Remboursement total : les articles de cet achat sont retirés (sauf s'ils viennent aussi d'un autre achat).
create or replace function public.rembourser(p_paiement text) returns int
language plpgsql security definer set search_path = public as $$
declare a achats%rowtype; o objets%rowtype; i objets%rowtype; x text; n int := 0;
begin
  if coalesce(p_paiement, '') = '' then return 0; end if;
  insert into remboursements(paiement) values (p_paiement) on conflict do nothing;
  for a in select * from achats where paiement = p_paiement and rembourse is null for update loop
    update achats set rembourse = now() where ref = a.ref;
    n := n + 1;
    select * into o from objets where id = a.objet;
    foreach x in array case when o.type = 'pack' then string_to_array(o.valeur, ',') else array[o.id] end loop
      continue when exists (select 1 from achats b join objets p on p.id = b.objet where b.joueur = a.joueur and b.rembourse is null
        and (p.id = x or (p.type = 'pack' and x = any(string_to_array(p.valeur, ',')))));
      delete from possessions where joueur = a.joueur and objet = x;
      select * into i from objets where id = x;
      update profils set
        avatar = case when i.type = 'avatar' and avatar = i.valeur then 'zo' else avatar end,
        cadre = case when i.type = 'cadre' and cadre = i.valeur then null else cadre end,
        fond = case when i.type = 'fond' and fond = i.valeur then null else fond end,
        titre = case when i.type = 'titre' and titre = i.valeur then null else titre end
      where id = a.joueur;
    end loop;
  end loop;
  return n;
end $$;

create or replace function public.mes_achats() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('nom', o.nom, 'cents', a.cents, 'quand', a.quand, 'rembourse', a.rembourse is not null,
    'ref', right(a.ref, 10)) order by a.quand desc), '[]')
  from achats a join objets o on o.id = a.objet where a.joueur = auth.uid()
$$;

revoke execute on function public.accorder(uuid,text,text,int,text,timestamptz), public.rembourser(text), public.mes_achats() from public, anon, authenticated;
grant execute on function public.accorder(uuid,text,text,int,text,timestamptz), public.rembourser(text) to service_role;
grant execute on function public.mes_achats() to authenticated;
commit;
