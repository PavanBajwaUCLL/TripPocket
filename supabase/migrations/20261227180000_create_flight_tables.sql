-- Gives flights and their stops their own tables, and moves the flights that
-- were saved in trip_items. Safe to run more than once.

begin;

-- 1. Tables. Times are the local time at the airport, so without a time zone.
create table if not exists public.flights (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  from_city text not null check (from_city <> ''),
  to_city text not null check (to_city <> ''),
  departs_at timestamp not null,
  airline text not null default '',
  flight_number text not null default '',
  terminal text not null default '',
  seat text not null default '',
  booking_reference text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.flight_stops (
  id uuid primary key default gen_random_uuid(),
  flight_id uuid not null references public.flights (id) on delete cascade,
  position smallint not null check (position > 0),
  city text not null check (city <> ''),
  departs_at timestamp not null,
  airline text not null default '',
  flight_number text not null default '',
  terminal text not null default '',
  seat text not null default '',
  created_at timestamptz not null default now(),
  unique (flight_id, position)
);

create index if not exists flights_trip_id_idx on public.flights (trip_id);

-- 2. Only signed-in users can reach the tables, and only their own rows.
revoke all on public.flights, public.flight_stops from anon;
grant select, insert, update, delete on public.flights, public.flight_stops to authenticated;

alter table public.flights enable row level security;
alter table public.flight_stops enable row level security;

drop policy if exists "Users manage flights of their own trips" on public.flights;
create policy "Users manage flights of their own trips" on public.flights
  for all to authenticated
  using (
    exists (
      select 1 from public.trips
      where trips.id = flights.trip_id and trips.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.trips
      where trips.id = flights.trip_id and trips.user_id = (select auth.uid())
    )
  );

drop policy if exists "Users manage stops of their own flights" on public.flight_stops;
create policy "Users manage stops of their own flights" on public.flight_stops
  for all to authenticated
  using (
    exists (
      select 1 from public.flights
      join public.trips on trips.id = flights.trip_id
      where flights.id = flight_stops.flight_id and trips.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.flights
      join public.trips on trips.id = flights.trip_id
      where flights.id = flight_stops.flight_id and trips.user_id = (select auth.uid())
    )
  );

-- 3. Move the existing flights. A flight is only removed from trip_items after
-- it has been copied.
insert into public.flights (
  id, trip_id, from_city, to_city, departs_at,
  airline, flight_number, terminal, seat, booking_reference, created_at
)
select
  id, trip_id, details ->> 'from', details ->> 'to', starts_at at time zone 'UTC',
  coalesce(details ->> 'airline', ''), coalesce(details ->> 'flightNumber', ''),
  coalesce(details ->> 'terminal', ''), coalesce(details ->> 'seat', ''),
  coalesce(details ->> 'bookingReference', ''), coalesce(created_at, now())
from public.trip_items
where type = 'flight' and starts_at is not null
  and details ->> 'from' <> '' and details ->> 'to' <> ''
on conflict (id) do nothing;

insert into public.flight_stops (
  flight_id, position, city, departs_at, airline, flight_number, terminal, seat
)
select
  item.id, stop.position, stop.value ->> 'city',
  ((stop.value ->> 'date') || ' ' || (stop.value ->> 'departure'))::timestamp,
  coalesce(stop.value ->> 'airline', ''), coalesce(stop.value ->> 'flightNumber', ''),
  coalesce(stop.value ->> 'terminal', ''), coalesce(stop.value ->> 'seat', '')
from public.trip_items as item
join public.flights on flights.id = item.id
cross join lateral jsonb_array_elements(
  coalesce(item.details -> 'stops', '[]'::jsonb)
) with ordinality as stop (value, position)
where item.type = 'flight'
on conflict (flight_id, position) do nothing;

delete from public.trip_items
using public.flights
where trip_items.type = 'flight' and flights.id = trip_items.id;

commit;

-- Shows the result: one policy for each table, and the number of flights.
select tablename, policyname,
  (select count(*) from public.flights) as flights,
  (select count(*) from public.flight_stops) as stops
from pg_policies
where schemaname = 'public' and tablename in ('flights', 'flight_stops')
order by tablename;
