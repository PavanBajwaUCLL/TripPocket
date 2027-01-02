-- Adds boarding passes to flights, with private storage for the files.
-- Safe to run more than once.

begin;

-- 1. Where the file of each boarding pass is stored.
alter table public.flights add column if not exists boarding_pass_path text;
alter table public.flight_stops add column if not exists boarding_pass_path text;

-- 2. A private bucket. Files can only be opened with a temporary link.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'documents', 'documents', false, 10485760,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/heic']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- 3. Every user has a folder with their own id as its name.
drop policy if exists "Users read their own documents" on storage.objects;
create policy "Users read their own documents" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users upload their own documents" on storage.objects;
create policy "Users upload their own documents" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users delete their own documents" on storage.objects;
create policy "Users delete their own documents" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- 4. Flights have their own table now. trip_items is only removed when empty.
do $$
declare
  has_rows boolean;
begin
  if to_regclass('public.trip_items') is not null then
    execute 'select exists (select 1 from public.trip_items)' into has_rows;
    if not has_rows then
      drop table public.trip_items;
    end if;
  end if;
end;
$$;

commit;

-- Shows the result: 3 policies, a private bucket and no trip_items.
select
  (select count(*) from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and policyname like 'Users % their own documents') as policies,
  (select not public from storage.buckets where id = 'documents') as bucket_is_private,
  to_regclass('public.trip_items') is null as trip_items_removed;
