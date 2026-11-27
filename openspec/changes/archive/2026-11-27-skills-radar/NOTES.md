# Notes

## Summary

Implemented the skills-radar pure functions in `packages/shared/src/radar.ts` and exported them from `packages/shared/src/index.ts`:

- `AXES` (six axes) and `Axis` type.
- `studentShape`: sums strength weight 1 and interest weight 0.25 per axis, ignores unknown ids, scales by the largest axis value, rounds to 2 decimals, returns all zeros when nothing is known.
- `themeShape`: counts each axis across themes, scales by the largest count, rounds to 2 decimals, returns all zeros for no themes.
- `compareShapes`: returns `{ gaps }` of at most three positive `theme - student` gaps, largest first, ties in `AXES` order (stable sort over an `AXES`-ordered build), rounded to 2 decimals.

## Verification

- `studentShape` "strengths and interests combined" and "nothing known" — `packages/shared/src/radar.test.ts`.
- `themeShape` "three themes" — same file.
- `compareShapes` "the widest gaps" and "no gap" — same file.
- `npm run check` passes (typecheck, lint, 92 tests across 18 files).
- `npm run build` passes.

## Docs to update

None.

## Test concerns

None.
