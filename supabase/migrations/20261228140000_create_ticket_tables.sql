-- Adds transport and tickets to a trip, with their files.
-- Safe to run more than once.

begin;

-- 1. The date and time are the local ones of the place, so without a time zone.
create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  type text not null check (type in ('transport', 'museum', 'event', 'other')),
  name text not null check (name <> ''),
  date date not null,
  time time,
  from_place text not null default '',
  to_place text not null default '',
  reservation_number text not null default '',
  created_at timestamptz not null default now(),
  -- Only transport has a route, and a route has both places or none.
  constraint tickets_route_check check (
    (from_place = '') = (to_place = '')
    and (type = 'transport' or from_place = '')
  )
);

create index if not exists tickets_trip_id_idx on public.tickets (trip_id);

-- 2. A ticket can have several files, for example one for each traveler. A file
--    shows a QR code, a barcode or a normal ticket.
--    An earlier version of this script called this table ticket_codes.
do $$
begin
  if to_regclass('public.ticket_codes') is not null
    and to_regclass('public.ticket_files') is null then
    alter table public.ticket_codes rename to ticket_files;
    alter index if exists public.ticket_codes_ticket_id_idx
      rename to ticket_files_ticket_id_idx;
    drop policy if exists "Users manage QR codes of their own tickets"
      on public.ticket_files;
  end if;
end;
$$;

create table if not exists public.ticket_files (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.tickets (id) on delete cascade,
  name text not null default '',
  file_path text not null check (file_path <> ''),
  created_at timestamptz not null default now()
);

create index if not exists ticket_files_ticket_id_idx
  on public.ticket_files (ticket_id);

-- 3. Only signed-in users can reach the tables, and only their own rows.
revoke all on public.tickets, public.ticket_files from anon;
grant select, insert, update, delete
  on public.tickets, public.ticket_files to authenticated;
alter table public.tickets enable row level security;
alter table public.ticket_files enable row level security;

drop policy if exists "Users manage tickets of their own trips" on public.tickets;
create policy "Users manage tickets of their own trips" on public.tickets
  for all to authenticated
  using (
    exists (
      select 1 from public.trips
      where trips.id = tickets.trip_id and trips.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.trips
      where trips.id = tickets.trip_id and trips.user_id = (select auth.uid())
    )
  );

drop policy if exists "Users manage files of their own tickets"
  on public.ticket_files;
create policy "Users manage files of their own tickets" on public.ticket_files
  for all to authenticated
  using (
    exists (
      select 1 from public.tickets
      join public.trips on trips.id = tickets.trip_id
      where tickets.id = ticket_files.ticket_id
        and trips.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.tickets
      join public.trips on trips.id = tickets.trip_id
      where tickets.id = ticket_files.ticket_id
        and trips.user_id = (select auth.uid())
    )
  );

commit;

-- Shows the result: 2 policies and the number of tickets.
select
  (select count(*) from pg_policies
    where schemaname = 'public'
      and tablename in ('tickets', 'ticket_files')) as policies,
  (select count(*) from public.tickets) as tickets;
