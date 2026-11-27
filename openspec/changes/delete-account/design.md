# Design

## Data model
No new table. `public.delete_my_account(confirmation text) returns void language plpgsql security definer set search_path = ''`:
- `auth.uid()` null: raise with errcode `42501`.
- `confirmation` is not exactly `DELETE` (case-sensitive): raise with errcode `22023`.
- Otherwise `delete from auth.users where id = auth.uid()`; the profile goes by its `on delete cascade`. Every later table that references `public.profiles` must cascade too, so nothing linked to the user remains.
- `revoke execute ... from public, anon; grant execute ... to authenticated;`

## Contracts
RPC `delete_my_account` for the settings page later.

## Failure modes
Wrong word or signed out: nothing is deleted. Another user's data is never touched (the function only uses `auth.uid()`).

## Alternatives
Deleting through the service role from a route handler: needs the service key in a page path; the definer function keeps it in the database.

## ADR impact
Follows decision 0002 (deletion removes everything linked to the user).
