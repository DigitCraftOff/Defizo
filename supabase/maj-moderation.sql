-- Playzo, modération des pseudos. À coller dans Supabase > SQL Editor, puis Run. Peut être relancé.
create table if not exists public.mots_interdits (mot text primary key, entier boolean not null default false);
create table if not exists public.signalements (
  par uuid not null references public.profils(id) on delete cascade,
  vise uuid not null references public.profils(id) on delete cascade,
  quand timestamptz not null default now(), primary key (par, vise));
alter table public.mots_interdits enable row level security;
alter table public.signalements enable row level security;

-- entier = false : refusé même collé à d'autres lettres. entier = true : refusé seulement comme mot à part.
insert into public.mots_interdits (mot, entier) values
 ('connard',false),('connasse',false),('salope',false),('salaud',false),('putain',false),('encule',false),('enfoire',false),('batard',false),
 ('pouffiasse',false),('petasse',false),('nique',false),('niquer',false),('branleur',false),('couille',false),('bite',true),('chatte',true),('pute',true),('con',true),('cul',true),('pd',true),('fdp',true),('ntm',true),
 ('negre',false),('negro',false),('bougnoul',false),('youpin',false),('bicot',true),('tapette',false),('pedophile',false),('pedo',true),
 ('hitler',false),('nazi',false),('fuck',false),('shit',true),('bitch',false),('nigger',false),('nigga',false),('porn',false),('viol',true),
 ('admin',false),('moderateur',false),('playzo',false),('digitcraft',false),('support',true),('officiel',false)
on conflict (mot) do nothing;

create or replace function public.pseudo_permis(p text) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare net text; colle text;
begin
  net := translate(lower(p), 'àâäéèêëîïôöùûüçñ013457', 'aaaeeeeiioouuucnoieast');
  net := btrim(regexp_replace(net, '[^a-z]+', ' ', 'g'));
  colle := replace(net, ' ', '');
  return not exists (select 1 from mots_interdits m where
    case when m.entier then m.mot = any(string_to_array(net, ' ')) or m.mot = colle
         else position(m.mot in colle) > 0 end);
end $$;
create or replace function public.verifier_pseudo() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not pseudo_permis(new.pseudo) then raise exception 'ce pseudo n’est pas autorisé'; end if;
  return new;
end $$;
drop trigger if exists profils_pseudo_permis on public.profils;
create trigger profils_pseudo_permis before insert or update of pseudo on public.profils
  for each row execute function public.verifier_pseudo();

create or replace function public.signaler(p_pseudo text) returns void
language plpgsql security definer set search_path = public as $$
declare cible uuid;
begin
  if not exists (select 1 from profils where id = auth.uid()) then raise exception 'pseudo requis'; end if;
  select id into cible from profils where lower(pseudo) = lower(btrim(p_pseudo));
  if cible is null then raise exception 'aucun joueur ne porte ce pseudo'; end if;
  if cible = auth.uid() then raise exception 'c’est toi'; end if;
  if (select count(*) from signalements where par = auth.uid() and quand > now() - interval '1 day') >= 10 then raise exception 'trop de signalements aujourd’hui'; end if;
  insert into signalements(par, vise) values (auth.uid(), cible) on conflict do nothing;
end $$;

-- Pour toi seulement (SQL Editor) :
--   select * from a_moderer;                  -> les pseudos signalés
--   select renommer_joueur('LePseudo');       -> le remplace par Joueur-xxxxxx et efface ses signalements
create or replace view public.a_moderer with (security_invoker = true) as
  select p.pseudo, count(*) as signalements, max(s.quand) as dernier
  from signalements s join profils p on p.id = s.vise group by p.pseudo order by 2 desc, 3 desc;
create or replace function public.renommer_joueur(p_pseudo text) returns text
language plpgsql security definer set search_path = public as $$
declare cible uuid; neuf text;
begin
  select id into cible from profils where lower(pseudo) = lower(btrim(p_pseudo));
  if cible is null then return 'joueur introuvable'; end if;
  neuf := 'Joueur-' || substr(replace(cible::text, '-', ''), 1, 8);
  update profils set pseudo = neuf where id = cible;
  delete from signalements where vise = cible;
  return neuf;
end $$;

revoke all on public.a_moderer from anon, authenticated;
revoke execute on function public.pseudo_permis(text), public.verifier_pseudo(), public.signaler(text), public.renommer_joueur(text) from public, anon, authenticated;
grant execute on function public.signaler(text) to authenticated;
