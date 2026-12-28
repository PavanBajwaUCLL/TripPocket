-- Adds documents to a trip, such as a travel insurance. Safe to run more than once.

begin;

-- 1. Only documents that belong to no flight, hotel or ticket. The files of those
--    stay in their own tables, and the app shows them all in one list.
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  name text not null check (name <> ''),
  file_path text not null check (file_path <> ''),
  created_at timestamptz not null default now()
);

create index if not exists documents_trip_id_idx on public.documents (trip_id);

-- 2. Only signed-in users can reach the table, and only their own rows.
revoke all on public.documents from anon;
grant select, insert, update, delete on public.documents to authenticated;
alter table public.documents enable row level security;

drop policy if exists "Users manage documents of their own trips" on public.documents;
create policy "Users manage documents of their own trips" on public.documents
  for all to authenticated
  using (
    exists (
      select 1 from public.trips
      where trips.id = documents.trip_id and trips.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.trips
      where trips.id = documents.trip_id and trips.user_id = (select auth.uid())
    )
  );

commit;

-- Shows the result: 1 policy and the number of documents.
select
  (select count(*) from pg_policies
    where schemaname = 'public' and tablename = 'documents') as policies,
  (select count(*) from public.documents) as documents;
