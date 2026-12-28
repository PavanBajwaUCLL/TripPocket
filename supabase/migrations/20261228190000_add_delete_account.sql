-- Lets users delete their own account. Safe to run more than once.

begin;

-- Only the database may delete an account, so this function does it with the rights
-- of its owner. It takes no id, so it can only delete the account that calls it.
-- The trips and everything in them are deleted with it, because they belong to it.
create or replace function public.delete_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke execute on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;

commit;

-- Shows the result: signed-in users can call it, and others cannot.
select
  has_function_privilege('authenticated', 'public.delete_account()', 'execute')
    as signed_in_users,
  has_function_privilege('anon', 'public.delete_account()', 'execute')
    as visitors;
