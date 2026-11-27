# Notes — career maps storage

## Summary

Added `supabase/migrations/20261127164051_career_maps.sql`:

- `public.career_maps` (id, user_id → profiles cascade, `source in ('ai','rules')`, `map` jsonb, `created_at`), index `(user_id, created_at desc)`, RLS enabled.
- Policies: authenticated select/insert own rows (`user_id = auth.uid()`). No update/delete policy or grant.
- Grants: authenticated `select` and `insert (user_id, source, map)`; `service_role` all.
- `public.latest_career_map() returns setof public.career_maps`, `language sql stable security invoker set search_path = ''`, newest row by `created_at desc, id desc` limit 1; execute granted to authenticated.

## Deviation from design.md

The design's `map` check `jsonb_typeof(map -> 'themes') = 'array'` passes when the key is missing, because `map -> 'themes'` is SQL NULL, `jsonb_typeof(NULL)` is NULL and `NULL = 'array'` is NULL (check constraints pass on NULL). That would have let `{"summary": "x"}` in, contradicting the spec and the test. Implemented as `jsonb_typeof(map) = 'object' and map ? 'themes' and jsonb_typeof(map -> 'themes') = 'array'`, which rejects a missing or non-array `themes` with 23514.

## How each scenario is verified

- two maps, latest wins — inserts a `rules` then an `ai` map, `latest_career_map()` returns `ai`.
- no map yet — `latest_career_map()` returns no rows for a student with no map.
- invalid rows and edits — `source 'manual'` and `{"summary":"x"}` fail 23514; update/delete fail 42501 (no grant); the stored map is unchanged.
- another student and an anonymous caller — Lan sees none of Minh's rows, Lan's insert under Minh's id fails 42501 (RLS), anonymous select fails 42501 (no grant).

## Docs to update

None (no user-facing copy or API surface changed in this change).

## Test concerns

None. The written tests match the spec; the only failure was the design's missing-key NULL bug in the check constraint, fixed in the migration (above), not in the tests.
