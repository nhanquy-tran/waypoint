Depends on: #5, #8, #9
Touches: career-map-generation

# Career map generation flow

Implements #25.

## Why
Submitting the quiz must always end in a stored career map: the AI one when it works, the rule-based one otherwise (decision 0003).

## What changes
- `apps/web/src/lib/career-map/generate.ts`: `buildCareerMapPrompt(answers, locale)` and `generateCareerMap(deps, answers, locale)`.
- Tests with fakes in `apps/web/src/lib/career-map/generate.test.ts`.

## Out of scope
- The Anthropic client wiring and Supabase RPC adapters (a later change passes them in), the page.
