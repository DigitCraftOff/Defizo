-- Défizo : inviter un ami dans tous les jeux à plusieurs (salons de la ludothèque compris).
-- À coller en une fois dans Supabase > SQL Editor, puis Run. Peut être relancé sans risque.
create or replace function public.inviter(p_pseudo text, p_jeu text, p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare a uuid := id_de(p_pseudo);
begin
  if a is null or not sont_amis(auth.uid(), a) then raise exception 'vous n’êtes pas encore amis'; end if;
  if p_jeu not in ('morpion','alignes','dames','belote','tarot','rami','president','yams','petitbac','chromo','escalier','plusbas','troistours','glow','gloup','gouache','grandgalop','letroquet') or p_code !~ '^[A-Z0-9]{5}$' then raise exception 'invitation impossible'; end if;
  insert into invitations values (auth.uid(), a, p_jeu, p_code, now())
  on conflict (de, pour) do update set jeu = excluded.jeu, code = excluded.code, cree = now();
end $$;

create or replace function public.n_invitation() returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform notifier(new.pour, 'amis', 'invit:' || new.de, pseudo_de(new.de) || ' t’invite à jouer', 'La partie t’attend.',
    case when new.jeu in ('glow','gloup','gouache','grandgalop','letroquet','belote','tarot','rami','president','yams','petitbac','chromo','escalier','plusbas','troistours') then 'jouer.html?j=' || new.jeu || '&salon=' || new.code else 'duel.html?j=' || new.jeu || '&code=' || new.code end);
  return new;
end $$;

select case when pg_get_functiondef('public.inviter(text,text,text)'::regprocedure) like '%letroquet%' then 'OK' else 'MANQUE' end as invitations_salons,
       case when pg_get_functiondef('public.n_invitation()'::regprocedure) like '%letroquet%' then 'OK' else 'MANQUE' end as lien_des_notifications;
