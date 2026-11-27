-- Delete my account: a signed-in user permanently deletes their own account and everything linked to it.
-- The confirmation word gates the destructive action; only the caller's own row is ever touched (auth.uid()).

create function public.delete_my_account(confirmation text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then
    raise exception 'sign-in required' using errcode = '42501';
  end if;

  if confirmation is distinct from 'DELETE' then
    raise exception 'type DELETE to confirm' using errcode = '22023';
  end if;

  delete from auth.users where id = (select auth.uid());
end;
$$;

revoke execute on function public.delete_my_account(text) from public, anon;
grant execute on function public.delete_my_account(text) to authenticated;
