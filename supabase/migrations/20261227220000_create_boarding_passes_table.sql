-- Gives every traveler their own seat and boarding pass on a flight, and moves
-- the existing ones to the account owner. Safe to run more than once.

begin;

-- 1. One row for each traveler on each flight of a journey.
create table if not exists public.boarding_passes (
  id uuid primary key default gen_random_uuid(),
  flight_id uuid not null references public.flights (id) on delete cascade,
  -- The stop this flight leaves from. Empty for the first flight.
  stop_id uuid references public.flight_stops (id) on delete cascade,
  traveler_name text not null check (traveler_name <> ''),
  seat text not null default '',
  file_path text,
  created_at timestamptz not null default now()
);

create index if not exists boarding_passes_flight_id_idx
  on public.boarding_passes (flight_id);
create index if not exists boarding_passes_stop_id_idx
  on public.boarding_passes (stop_id);
-- A traveler has one boarding pass for each flight.
create unique index if not exists boarding_passes_traveler_key
  on public.boarding_passes (
    flight_id,
    coalesce(stop_id, '00000000-0000-0000-0000-000000000000'::uuid),
    traveler_name
  );

-- 2. Only signed-in users can reach the table, and only their own rows.
revoke all on public.boarding_passes from anon;
grant select, insert, update, delete on public.boarding_passes to authenticated;
alter table public.boarding_passes enable row level security;

drop policy if exists "Users manage boarding passes of their own flights"
  on public.boarding_passes;
create policy "Users manage boarding passes of their own flights"
  on public.boarding_passes
  for all to authenticated
  using (
    exists (
      select 1 from public.flights
      join public.trips on trips.id = flights.trip_id
      where flights.id = boarding_passes.flight_id
        and trips.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.flights
      join public.trips on trips.id = flights.trip_id
      where flights.id = boarding_passes.flight_id
        and trips.user_id = (select auth.uid())
    )
    and (
      stop_id is null
      or exists (
        select 1 from public.flight_stops
        where flight_stops.id = boarding_passes.stop_id
          and flight_stops.flight_id = boarding_passes.flight_id
      )
    )
  );

-- 3. Move the existing seats and boarding passes, then remove the old columns.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'flights'
      and column_name = 'boarding_pass_path'
  ) then
    execute $move$
      insert into public.boarding_passes (
        flight_id, stop_id, traveler_name, seat, file_path
      )
      select flights.id, leg.stop_id,
        coalesce(nullif(trim(users.name), ''), 'Me'), leg.seat, leg.file_path
      from public.flights
      join public.trips on trips.id = flights.trip_id
      left join public.users on users.id = trips.user_id
      cross join lateral (
        select null::uuid as stop_id, flights.seat, flights.boarding_pass_path as file_path
        union all
        select stop.id, stop.seat, stop.boarding_pass_path
        from public.flight_stops as stop
        where stop.flight_id = flights.id
      ) as leg
      on conflict do nothing
    $move$;
    alter table public.flights drop column seat, drop column boarding_pass_path;
    alter table public.flight_stops drop column seat, drop column boarding_pass_path;
  end if;
end;
$$;

commit;

-- Shows the result: 1 policy, and as many files as you had uploaded.
select
  (select count(*) from pg_policies
    where schemaname = 'public' and tablename = 'boarding_passes') as policies,
  count(*) as boarding_passes,
  count(file_path) as files
from public.boarding_passes;
