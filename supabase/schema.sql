-- Run once in the SQL Editor of your Supabase project.
-- Account creation uses the create-member Edge Function. Never put a secret key in the mobile app.

create table if not exists public.clan_state (
  id uuid primary key default gen_random_uuid(),
  genealogy jsonb not null default '{"clanName":"Dòng họ của tôi","origin":"","people":[]}'::jsonb,
  revision bigint not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  clan_id uuid not null references public.clan_state(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9]+$'),
  person_id text,
  role text not null check (role in ('admin', 'member')),
  must_change_password boolean not null default true,
  created_at timestamptz not null default now(),
  unique (clan_id, person_id)
);

create index if not exists accounts_clan_id_idx on public.accounts(clan_id);

create table if not exists public.account_deletion_requests (
  user_id uuid primary key references auth.users(id) on delete cascade,
  clan_id uuid not null references public.clan_state(id) on delete cascade,
  requested_at timestamptz not null default now()
);

alter table public.clan_state enable row level security;
alter table public.accounts enable row level security;
alter table public.account_deletion_requests enable row level security;

drop policy if exists deletion_request_read_self on public.account_deletion_requests;
create policy deletion_request_read_self on public.account_deletion_requests
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists deletion_request_insert_self on public.account_deletion_requests;
create policy deletion_request_insert_self on public.account_deletion_requests
  for insert to authenticated with check (
    user_id = (select auth.uid()) and exists (
      select 1 from public.accounts a
      where a.user_id = (select auth.uid())
        and a.clan_id = account_deletion_requests.clan_id
    )
  );

drop policy if exists accounts_read_self on public.accounts;
create policy accounts_read_self on public.accounts
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists clan_read_members on public.clan_state;
create policy clan_read_members on public.clan_state
  for select to authenticated using (
    exists (
      select 1 from public.accounts a
      where a.clan_id = id and a.user_id = (select auth.uid())
        and a.must_change_password = false
    )
  );

-- Publish clan updates so signed-in members can receive them through Realtime.
-- The existing SELECT policy still restricts each member to their own clan.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public' and tablename = 'clan_state'
  ) then
    alter publication supabase_realtime add table public.clan_state;
  end if;
end;
$$;

create or replace function public.save_genealogy(
  p_clan_id uuid, p_expected_revision bigint, p_genealogy jsonb
) returns bigint
language plpgsql security definer set search_path = '' as $$
declare next_revision bigint;
begin
  if not exists (
    select 1 from public.accounts
    where clan_id = p_clan_id and user_id = (select auth.uid())
      and role = 'admin' and must_change_password = false
  ) then
    raise exception 'Not allowed to edit this clan';
  end if;
  if jsonb_typeof(p_genealogy->'people') <> 'array'
     or jsonb_typeof(p_genealogy->'clanName') <> 'string' then
    raise exception 'Invalid genealogy document';
  end if;

  update public.clan_state
     set genealogy = p_genealogy, revision = revision + 1
   where id = p_clan_id and revision = p_expected_revision
   returning revision into next_revision;
  if next_revision is null then
    raise exception 'Genealogy changed on another device; reload before saving';
  end if;
  return next_revision;
end;
$$;

revoke all on function public.save_genealogy(uuid, bigint, jsonb) from public, anon;
grant execute on function public.save_genealogy(uuid, bigint, jsonb) to authenticated;

-- Bootstrap after creating the admin Auth user in Authentication > Users.
-- Use a strong admin password. Replace ADMIN_USER_ID and the clan name below.
-- insert into public.clan_state (genealogy)
-- values ('{"clanName":"Dòng họ của tôi","origin":"","people":[]}'::jsonb)
-- returning id;
-- insert into public.accounts
--   (user_id, clan_id, username, role, must_change_password)
-- values
--   ('ADMIN_USER_ID', 'CLAN_ID_FROM_PREVIOUS_QUERY', 'admin', 'admin', false);
