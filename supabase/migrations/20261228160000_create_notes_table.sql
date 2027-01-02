-- Adds notes to a trip. Safe to run more than once.

begin;

-- 1. The content keeps the lines as the traveler typed them.
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  title text not null check (title <> ''),
  content text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists notes_trip_id_idx on public.notes (trip_id);

-- 2. Only signed-in users can reach the table, and only their own rows.
revoke all on public.notes from anon;
grant select, insert, update, delete on public.notes to authenticated;
alter table public.notes enable row level security;

drop policy if exists "Users manage notes of their own trips" on public.notes;
create policy "Users manage notes of their own trips" on public.notes
  for all to authenticated
  using (
    exists (
      select 1 from public.trips
      where trips.id = notes.trip_id and trips.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.trips
      where trips.id = notes.trip_id and trips.user_id = (select auth.uid())
    )
  );

commit;

-- Shows the result: 1 policy and the number of notes.
select
  (select count(*) from pg_policies
    where schemaname = 'public' and tablename = 'notes') as policies,
  (select count(*) from public.notes) as notes;
