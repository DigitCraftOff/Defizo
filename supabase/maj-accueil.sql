-- Tenue offerte aux nouveaux joueurs (une seule fois par compte). Peut être relancé sans risque.
alter table public.profils add column if not exists depart text;
create or replace function public.offrir_depart(p_objet text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'connexion requise'; end if;
  if p_objet not in ('v_marin','v_hawai','v_robe','v_maillot') then raise exception 'tenue non offerte'; end if;
  update profils set depart = p_objet where id = auth.uid() and depart is null;
  if not found then return false; end if;
  insert into possessions values (auth.uid(), p_objet) on conflict do nothing;
  return true;
end $$;
revoke execute on function public.offrir_depart(text) from public, anon, authenticated;
grant execute on function public.offrir_depart(text) to authenticated;
