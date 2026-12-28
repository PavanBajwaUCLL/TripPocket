-- Adds the traveler's own plans to a trip, such as a dinner with friends. Safe to run more than once.

begin;

-- 1. Only plans without a booking. Flights, hotels and tickets stay in their own
--    tables, and the timeline of the app shows them all together. The date and time
--    are the local ones of the place, so without a time zone.
create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  title text not null check (title <> ''),
  date date not null,
  time time,
  notes text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists plans_trip_id_idx on public.plans (trip_id);

-- 2. Only signed-in users can reach the table, and only their own rows.
revoke all on public.plans from anon;
grant select, insert, update, delete on public.plans to authenticated;
alter table public.plans enable row level security;

drop policy if exists "Users manage plans of their own trips" on public.plans;
create policy "Users manage plans of their own trips" on public.plans
  for all to authenticated
  using (
    exists (
      select 1 from public.trips
      where trips.id = plans.trip_id and trips.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.trips
      where trips.id = plans.trip_id and trips.user_id = (select auth.uid())
    )
  );

commit;

-- Shows the result: 1 policy and the number of plans.
select
  (select count(*) from pg_policies
    where schemaname = 'public' and tablename = 'plans') as policies,
  (select count(*) from public.plans) as plans;
