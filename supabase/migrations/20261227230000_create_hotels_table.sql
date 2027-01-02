-- Adds the hotels of a trip. Safe to run more than once.

begin;

-- 1. The dates and times are the local ones of the hotel, so without a time zone.
create table if not exists public.hotels (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  name text not null check (name <> ''),
  address text not null default '',
  check_in_date date not null,
  check_in_time time,
  check_out_date date not null,
  check_out_time time,
  phone text not null default '',
  reservation_number text not null default '',
  note text not null default '',
  confirmation_path text,
  created_at timestamptz not null default now(),
  constraint hotels_dates_check check (check_out_date > check_in_date)
);

create index if not exists hotels_trip_id_idx on public.hotels (trip_id);

-- 2. Only signed-in users can reach the table, and only their own rows.
revoke all on public.hotels from anon;
grant select, insert, update, delete on public.hotels to authenticated;
alter table public.hotels enable row level security;

drop policy if exists "Users manage hotels of their own trips" on public.hotels;
create policy "Users manage hotels of their own trips" on public.hotels
  for all to authenticated
  using (
    exists (
      select 1 from public.trips
      where trips.id = hotels.trip_id and trips.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.trips
      where trips.id = hotels.trip_id and trips.user_id = (select auth.uid())
    )
  );

commit;

-- Shows the result: 1 policy and the number of hotels.
select
  (select count(*) from pg_policies
    where schemaname = 'public' and tablename = 'hotels') as policies,
  (select count(*) from public.hotels) as hotels;
