# Notes — profile-validation

## Summary

Implemented `validateProfile` and `CAMPUSES` in `packages/shared/src/profile.ts` and exported them from `packages/shared/src/index.ts`.

- `displayName`: trimmed; empty after trimming → `required`, over 80 characters → `too_long`, non-string → `invalid`.
- `campus`: must be one of `CAMPUSES`; missing → `required`, otherwise `invalid`.
- `grade`: whole number 6–12, accepted as a number or a numeric string (converted to a number); missing → `required`, otherwise `invalid`.
- `language`: `en` or `vi`; missing → `required`, otherwise `invalid`.

Validation uses zod (already a dependency) for campus, grade and language; the name is trimmed and length-checked explicitly so it maps directly to the `required`/`too_long` codes.

## Scenario verification

All four scenarios in `packages/shared/src/profile.test.ts` pass:

- valid input with a numeric string grade → `{ ok: true, value: { displayName: "Minh", campus: "Times City", grade: 10, language: "vi" } }`
- every field invalid → `{ ok: false, errors: { displayName: "required", campus: "invalid", grade: "invalid", language: "invalid" } }`
- long name, fractional grade and missing campus → `{ ok: false, errors: { displayName: "too_long", grade: "invalid", campus: "required" } }` with no language error
- input that is not an object (`null`) → `{ ok: false, errors: { displayName: "required", campus: "required", grade: "required", language: "required" } }`

`npm run check` (typecheck + lint + 74 tests) and `npm run build` both pass.

## Docs to update

None.
