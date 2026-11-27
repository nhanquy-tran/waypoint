Depends on: #7, #9
Touches: career-map, packages/shared/src/index.ts

# Rule-based career map

Implements #8.

## Why
When the AI is unavailable, over its limit or returns a bad map, students still get a map (decision 0003). It must be deterministic and use the same `CareerMap` shape.

## What changes
- `packages/shared/src/rule-map.ts`: `THEMES` catalogue and `buildRuleBasedMap(answers, locale)`.
- Export from `packages/shared/src/index.ts`.

## Out of scope
- Calling the AI, storage, the page.
