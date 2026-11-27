# supabase

SQL migrations. Tests run every migration in PGlite (`supabase/tests/harness.ts`); there is no hosted database yet.

- Never edit an applied migration; add a new one with the `add-migration` skill. CI fails if a new migration is not newer than every migration on main or reuses a version.
- Every table: RLS enabled. Students reach only their own rows (`user_id = (select auth.uid())`); role checks use `public.current_app_role()`. Grant column-level `update` for the columns users may edit.
- `security definer` functions: `set search_path = ''` and `revoke execute ... from public, anon, authenticated`; grant to `service_role` only where the server calls them.
- Migrations must be additive. Dropping or renaming anything needs the owner (`migration-approved`).
- Tests: `createDb()`, `createUser(db, name, role?)` (signs up through the trigger, which creates the profile; role defaults to student), `attempt(db, { user: userId } | "anon" | "service", sql, params)`.
