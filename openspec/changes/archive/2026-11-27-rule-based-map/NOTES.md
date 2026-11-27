# NOTES — rule-based-map

## Summary

Implemented the deterministic rule-based career map fallback (#8):

- `packages/shared/src/rule-map.ts` — `THEMES` catalogue (8 themes in the
  design's order, each with interests, axes, values, goals and EN/VI title,
  subjects, technicalSkills and softSkills) and `buildRuleBasedMap(answers,
  locale)`.
- `packages/shared/src/rule-map.ts` scores each theme as specified (3 per
  matching interest, 2 per strength whose radar axis is in the theme's axes,
  1 per matching value or goal), ranks by score with ties resolved in
  catalogue order, and returns the top three with ranks 1, 2 and 3.
- `why` names the matching interests and strengths in the locale (using
  short labels owned by `rule-map.ts`, not the quiz definition), and
  `summary` says the map was made without AI, both with a fallback sentence
  when nothing matches so empty answers still produce a valid map.
- Unknown locales fall back to English.
- `packages/shared/src/index.ts` re-exports the module (`export * from
  "./rule-map"`).
- `packages/shared/src/radar.ts` — exported the existing `STRENGTH_TO_AXIS`
  mapping so `rule-map.ts` can reuse the single source of truth for the
  strength → axis lookup (needed for scoring). This is the only change to an
  existing module beyond `index.ts`.

## Scenario verification

- **a technical student** — `rule-map.test.ts` asserts the order
  `technology` (12), `stem-engineering` (11), `healthcare` (2, ahead of
  `environment` on catalogue order). Passes.
- **a creative student** — asserts `arts-creative` (12),
  `media-communication` (9), `business` (2, ahead of `education-social`).
  Passes.
- **empty answers** — asserts `stem-engineering`, `technology`, `healthcare`
  (all score 0, catalogue order). Passes.
- **valid in both languages** — asserts `parseCareerMap` accepts `en`, `vi`
  and `fr` results, `vi` titles differ from `en`, `fr` deep-equals `en`, and
  the rank-1 theme's axes are `Technical`, `Analytical`. Passes.

`npm run check` (typecheck + lint + 135 tests) and `npm run build` both pass.

## Test concerns

None.

## Docs to update

None.
