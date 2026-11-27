# Notes: example-activities

## What changed
Added `supabase/migrations/20261127180332_example_activities.sql`, seeding the 12 example activities from the design into `public.activities`, each `is_example = true` with a 1–200 character summary and 2 or 3 skills. Each insert is guarded by `where not exists (select 1 from public.activities where title = ...)`, so re-running the file adds nothing.

The new tests pass:
- `npx vitest run supabase/tests/example-activities.test.ts` → 2/2 passed (seeded catalogue, running the seed twice).

## Test concerns

**The seed breaks a pre-existing test on main: `supabase/tests/activities.test.ts` → "reading and writing the catalogue" (line 44).**

That scenario (from `openspec/specs/activities/spec.md`, "Signed-in users read the catalogue") inserts two activities as the service role and asserts a student then reads exactly two rows — `[{ title: "Art club" }, { title: "Robotics club" }]`. It was written when the catalogue started empty. This change seeds 12 rows into `public.activities`, so the same `select title ... order by title` now returns 14 rows and the assertion fails.

The two requirements are fundamentally incompatible against the shared migration snapshot:

- `example-activities` (ADDED): "After migrations the catalogue SHALL contain the 12 example activities."
- `activities` (unchanged): a freshly migrated catalogue plus two service inserts yields exactly two rows.

The `example-activities` delta spec only ADDs its requirement; it does not MODIFY the existing "Signed-in users read the catalogue" requirement, and the test writer did not update `activities.test.ts`. I stopped here per the factory rule rather than weaken either test or work around it in the code (the seed must live in `public.activities` per `design.md`).

Likely resolution (for the debugger): MODIFY the existing activities requirement so its scenario accounts for the 12 seeded examples (for example, assert the two inserted titles are present among the seeded rows), and have the test writer update `activities.test.ts` accordingly. Alternatively, if the seed is not meant to share the `activities` table, that contradicts `design.md` and needs a spec change.

## Docs to update
None beyond the spec MODIFIED above (applied after merge).

## Debugging

One gate failure: `npm run check` → `supabase/tests/activities.test.ts` → "reading and writing the catalogue" (line 44).

- **Root cause**: the new migration seeds 12 example rows into `public.activities`. The pre-existing scenario `openspec/specs/activities/spec.md` → "reading and writing the catalogue" assumes a freshly migrated catalogue starts empty and asserts "Minh sees two" after two service inserts. The delta spec only ADDs a requirement (`openspec/changes/example-activities/specs/activities/spec.md`, "Twelve example activities are seeded") and does not MODIFY that existing scenario, so the two requirements contradict.
- **Evidence**: the failing assertion `expect(read.ok && read.rows).toEqual([{ title: "Art club" }, { title: "Robotics club" }])` receives 14 rows — the 12 seeded examples (Build a Weather Station … Five-a-side League Volunteer) plus the two inserted rows. The ADDED requirement says "After migrations the catalogue SHALL contain the 12 example activities"; the existing scenario says "Minh sees two".
- **Verdict**: spec (contradictory). Not code — the migration matches `design.md` ("Rows in `public.activities` … all `is_example = true`"). Not test — the assertion faithfully implements the stale scenario text, so no data or single assertion can be fixed to "check the scenario as written" without rewriting the scenario itself.
- **Question**: the change must MODIFY the existing `activities` requirement "Signed-in users read the catalogue; only the server writes it" so its scenario accounts for the 12 seeded examples (e.g. GIVEN the seeded catalogue, THEN the two inserted titles are present among the 14 rows — or the catalogue starts with the 12 examples), and the test writer updates `activities.test.ts` to match. Alternatively, if the examples must not share the `activities` table, `design.md` contradicts the data model and the spec needs that instead. Which is intended?

No code, test, or spec file changed.
