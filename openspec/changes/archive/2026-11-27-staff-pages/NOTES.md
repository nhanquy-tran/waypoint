# Notes

## What changed

- `apps/web/src/lib/actions/staff.ts`: implemented the four staff actions. They validate the form data first (invalid input never reaches the client), map database refusals like the student repository (`23505` duplicate, `42501` forbidden, `23514` invalid, anything else `unavailable`), and never throw.
  - `reviewAction`: upserts `map_reviews` on `student_id` with the counselor's id, valid status (`reviewed` | `needs_discussion`) and a trimmed note ≤ 1000.
  - `organisationAction`: validates name/logo/blurb/email/website, returns `invalid` with field errors without a call, and inserts (with `owner_id`) or updates by `id`.
  - `partnerActivityAction`: validates title/summary/category/commitment/skills (≤ 8) and inserts with `is_example = false` and `organisation_id`, or updates the five partner-editable columns by `id`.
  - `roleChangeAction`: validates the role against the four roles and calls `admin_set_role`.
- Page routes (thin, data loading kept in the excluded `page.tsx` files): `(app)/counselor`, `(app)/counselor/students/[id]`, `(app)/partner`, `(app)/admin`. Each loads through the caller's session and renders the view built earlier; the POST forms are wired to the actions via an optional `action` prop.
- `apps/web/src/components/counselor-view.tsx` (`StudentDetail`), `partner-view.tsx` and `admin-view.tsx`: accept an optional form `action` and, where needed, carry the hidden id (`studentId`, organisation `id`; the admin form already carried `userId`).

## How each scenario is verified

- `staff.test.ts` → "valid and invalid reviews": the fake records an upsert into `map_reviews` with `counselor_id` `c1`, status `needs_discussion` and trimmed note `Talk soon`, and status `done` returns `invalid` with no call.
- `staff.test.ts` → "organisation and activity": the `http://x.example` website returns `invalid` with a `website` field error and no call, and the valid activity inserts into `activities` with `is_example` false, `organisation_id` `o1` and skills `["a", "b"]`.
- `staff.test.ts` → "role changes": role `counselor` returns ok with an `admin_set_role` call, `42501` maps to `forbidden`, and role `owner` returns `invalid` with no call.

## Verification

- `npm run check` passes (typecheck, lint, 71 test files / 279 tests).
- `npm run check:ci` passes (coverage minimums).
- `npm run build` passes.

## Test concerns

- `staff.test.ts` posts the logo field as `logo`, but `PartnerView` (already on main) submits `logoEmoji` and the column is `logo_emoji`. `organisationAction` reads `logoEmoji` to match main; the invalid-website scenario never reads the logo field, so the test still passes. Flagging the naming inconsistency rather than changing the test.

## Notes (spec vs main)

- The design says the admin page loads "admin `admin_overview` and profiles", but main has no RLS policy that lets an admin select all `profiles` rows (only `profiles_select_own` and the counselor campus policy). The admin page therefore loads `admin_overview()` plus `profiles.select()`, which under current RLS returns only the admin's own row, so the user list is not yet populated for admins. No migration was added because the change's design says "Data model: none new". This needs an admin read function/policy in a follow-up.

## Docs to update

- None (no doc-only deliverables).

## Scope narrowed at the gate
The review of PR #148 found that admins cannot read other profiles (no admin select policy), so the admin user list is empty. That was a spec gap. This change delivers the tested staff actions, the counselor and partner organisation pages, and the admin overview. The admin user list, the partner activity form, error display and no-row updates are #149.
