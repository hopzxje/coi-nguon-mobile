-- Run in the Supabase SQL Editor after creating and auto-confirming
-- admin@members.example.com in Authentication > Users.
do $$
declare
  admin_id uuid;
  new_clan_id uuid;
begin
  select id into admin_id from auth.users
  where email = 'admin@members.example.com';

  if admin_id is null then
    raise exception 'Create admin@members.example.com in Authentication > Users first';
  end if;

  if exists (select 1 from public.accounts where user_id = admin_id) then
    raise exception 'Admin is already linked to a clan';
  end if;

  insert into public.clan_state (genealogy)
  values ('{"clanName":"Dòng họ của tôi","origin":"","people":[]}'::jsonb)
  returning id into new_clan_id;

  insert into public.accounts
    (user_id, clan_id, username, role, must_change_password)
  values
    (admin_id, new_clan_id, 'admin', 'admin', false);
end;
$$;
