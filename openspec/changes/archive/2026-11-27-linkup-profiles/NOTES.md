# LinkUp profiles — implementation notes

## What changed

- `supabase/migrations/20261127170949_linkup_profiles.sql` (new): table `public.linkup_profiles` and function `public.linkup_directory()` exactly as in the design. No product-code changes; tests were already in place.

## How each scenario is verified

- **create, edit and limits** — owner insert and update policies plus the `cardinality(interests) <= 8` check. The test inserts a profile, updates `project`, reads it back, and the nine-interest write fails with 23514.
- **no direct access to others** — `select` policy filters to `user_id = auth.uid()`; the update policy filters to the caller's own rows, so updating Lan's row affects 0 rows.
- **visible, hidden and staff** — `linkup_directory()` joins profiles, keeps `visible` rows with `role = 'student'`, excludes the caller, and returns exactly the 8 contract columns (no `email`). Tuan (hidden) and Hoa (counselor) are omitted.
- **hiding and anonymous** — hiding is an update (no delete policy exists); the anonymous call fails with 42501 because execute is revoked from `anon` (and `public`).

## Test concerns

None.

## Docs to update

None.
