# Notes

## What changed

- `apps/web/src/components/admin-view.tsx`: implemented `AdminView` — overview numbers (users by role, quizzes, maps total/today/week, connections, pending requests, AI uses today), a `get` filter form (`q` search, `roleFilter` select with `all` plus the four roles), and the user list filtered by role and by trimmed, case-insensitive name/email match, each row carrying a `post` role-change form (`userId` hidden input, `role` select with the current role selected, `admin.changeRole` button). Empty list renders `admin.noUsers`.
- `apps/web/src/components/partner-view.tsx`: implemented `PartnerView` — `partner.createIntro` plus an empty form when `organisation` is null, otherwise the pre-filled form (name max 80, logo emoji max 8, blurb max 300, contact email, website), then the activity stats with completion `round(100 * completed / saved)` (0 when `saved` is 0) or `partner.noActivities`, and the `partner.anonymous` line.
- `packages/shared/src/i18n.ts`: added `admin.*` and `partner.*` keys in both English and Vietnamese.

## How each scenario is verified

- AdminView filtered users (`admin-view.test.tsx`): renders `7` from `aiUsesToday`, keeps only `Hoa` (counselor role + trimmed `HOA` query), and Hoa's `userId` form has the `counselor` option selected.
- AdminView no users match (`admin-view.test.tsx`): `zzz` query with `all` roles renders `admin.noUsers` in Vietnamese.
- PartnerView organisation with stats (`partner-view.test.tsx`): name input pre-filled `Code Club Saigon`, `App Jam` completion `25`, `partner.anonymous` present, and `Robot Lab` (saved 0) shows `0` with no `NaN`/`Infinity`.
- PartnerView no organisation yet (`partner-view.test.tsx`): `partner.createIntro` in Vietnamese and an empty name input.

## Verification

- `npm run check` passes (typecheck, lint, 65 test files / 241 tests).
- `npm run build` passes.

## Docs to update

- None.
