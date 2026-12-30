-- L'application s'appelle désormais Défizo. Peut être relancé.
update public.objets set nom = replace(nom,'Playzo','Défizo'), valeur = replace(valeur,'Playzo','Défizo') where nom like '%Playzo%' or valeur like '%Playzo%';
update public.profils set titre = replace(titre,'Playzo','Défizo') where titre like '%Playzo%';
update public.clans set description = replace(description,'Playzo','Défizo') where description like '%Playzo%';
-- « Défizo » ne peut pas être pris comme pseudo, mais reste écrivable dans les discussions.
insert into public.mots_interdits (mot, entier) values ('defizo', false) on conflict (mot) do nothing;
create or replace function public.message_propre(p text) returns text
language plpgsql stable security definer set search_path = public as $$
declare mot text; net text; sortie text := '';
begin
  foreach mot in array regexp_split_to_array(p, '(?=\s)|(?<=\s)') loop
    net := regexp_replace(translate(lower(mot), 'àâäéèêëîïôöùûüçñ013457@$', 'aaaeeeeiioouuucnoieastas'), '[^a-z]', '', 'g');
    if net <> '' and exists (select 1 from mots_interdits m where m.mot not in ('admin','moderateur','playzo','defizo','digitcraft','support','officiel')
        and (net = m.mot or net = m.mot || 's' or (not m.entier and length(m.mot) >= 5 and position(m.mot in net) = 1))) then
      mot := '***';
    end if;
    sortie := sortie || mot;
  end loop;
  return sortie;
end $$;
