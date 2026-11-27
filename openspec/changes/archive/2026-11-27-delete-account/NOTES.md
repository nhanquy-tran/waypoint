# Notes

## Summary

Added `public.delete_my_account(confirmation text)` in `supabase/migrations/20261127154206_delete_my_account.sql`:

- `security definer set search_path = ''`, returns `void`.
- Raises SQLSTATE `42501` when `auth.uid()` is null (signed out).
- Raises SQLSTATE `22023` when `confirmation` is not exactly `DELETE` (case-sensitive; `is distinct from` also rejects `null`).
- Otherwise `delete from auth.users where id = auth.uid()`; the profile is removed by its existing `on delete cascade`.
- `revoke execute ... from public, anon; grant execute ... to authenticated;`.

The test file `supabase/tests/account-deletion.test.ts` already existed (written by the test writer) and covered all three scenarios. No test looked wrong, so none are flagged below.

## Scenario verification

- **a student deletes their account** — `attempt(db, { user: minh.userId }, "select public.delete_my_account($1)", ["DELETE"])` returns ok; only Lan's row remains in `auth.users` and `public.profiles`. Passes.
- **wrong confirmation word** — `delete` and `''` both fail with `22023`; Minh's profile still exists. Passes.
- **anonymous caller** — anon calling with `DELETE` fails with `42501` (execute revoked from `anon`, plus the `auth.uid()` null guard); Minh's profile still exists. Passes.

`npx vitest run supabase/tests` (9 tests), `npm run check` (typecheck + lint + 67 tests) and `npm run build` all pass.

## Test concerns

None.

## Docs to update

None.
