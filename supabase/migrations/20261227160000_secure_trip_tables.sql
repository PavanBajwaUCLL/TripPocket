-- Links users, trips and trip items to the signed-in account and makes sure
-- everyone can only reach their own data. Safe to run more than once.

begin;

-- 1. A row in public.users for every account, including existing ones.
alter table public.users drop constraint if exists users_id_fkey;
alter table public.users
  add constraint users_id_fkey foreign key (id)
  references auth.users (id) on delete cascade not valid;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (id, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

insert into public.users (id, name, email)
select id, coalesce(raw_user_meta_data ->> 'full_name', ''), coalesce(email, '')
from auth.users
on conflict (id) do nothing;

-- 2. A trip belongs to the account that creates it.
alter table public.trips alter column user_id set default auth.uid();
alter table public.trips drop constraint if exists trips_user_id_fkey;
alter table public.trips
  add constraint trips_user_id_fkey foreign key (user_id)
  references public.users (id) on delete cascade not valid;
alter table public.trips drop constraint if exists trips_dates_check;
alter table public.trips
  add constraint trips_dates_check check (end_date >= start_date) not valid;

create index if not exists trips_user_id_idx on public.trips (user_id);
create index if not exists trip_items_trip_id_idx on public.trip_items (trip_id);

-- 3. Only signed-in users can reach the tables.
revoke all on public.users, public.trips, public.trip_items from anon;
grant select, update on public.users to authenticated;
grant select, insert, update, delete on public.trips, public.trip_items to authenticated;

-- 4. Row Level Security: only your own rows.
alter table public.users enable row level security;
alter table public.trips enable row level security;
alter table public.trip_items enable row level security;

drop policy if exists "Users manage their own profile" on public.users;
create policy "Users manage their own profile" on public.users
  for all to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists "Users manage their own trips" on public.trips;
create policy "Users manage their own trips" on public.trips
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "Users manage items of their own trips" on public.trip_items;
create policy "Users manage items of their own trips" on public.trip_items
  for all to authenticated
  using (
    exists (
      select 1 from public.trips
      where trips.id = trip_items.trip_id and trips.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.trips
      where trips.id = trip_items.trip_id and trips.user_id = (select auth.uid())
    )
  );

commit;

-- Shows the result: exactly one policy per table is expected.
select tablename, policyname, roles, cmd
from pg_policies
where schemaname = 'public' and tablename in ('users', 'trips', 'trip_items')
order by tablename, policyname;
