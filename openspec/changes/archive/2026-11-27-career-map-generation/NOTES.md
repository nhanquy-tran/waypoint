# NOTES — career-map-generation

## Summary

Implemented the career map generation flow in `apps/web/src/lib/career-map/generate.ts`:

- `buildCareerMapPrompt(answers, locale)` builds a `{ system, user }` prompt. The system asks for JSON only, in the `CareerMap` shape (three ranked themes, field limits, axes from `AXES`), in English or Vietnamese, and frames the result as exploration, not prediction. The user text lists every option id and interest note, with nothing else.
- `generateCareerMap(deps, answers, locale)` calls `consumeMapQuota()`, then `callModel()`, then extracts the first/last `{...}` slice and runs `JSON.parse` + `parseCareerMap`. Quota, model and output failures log (`quota`, `model_error`, `invalid_output`) and fall back to `buildRuleBasedMap` + `saveMap("rules", ...)`. A valid map is stored as `ai`. `saveMap` errors propagate.

No existing behaviour contradicted: `CareerMap`, `QuizAnswers`, `parseCareerMap`, `buildRuleBasedMap` and `AXES` all already exist in `@waypoint/shared` on main and are reused.

## Verification

Each scenario in the delta spec is covered by `apps/web/src/lib/career-map/generate.test.ts` and passes:

- **AI map with text around the JSON** — the model returns prose + valid JSON; `saveMap` is called once with `ai` and the parsed map, result source `ai`.
- **quota exceeded** — quota throws; model not called, `saveMap` gets `rules` with `buildRuleBasedMap(answers, "en")`, log `quota`.
- **model error and invalid output** — model throw → `rules` + `model_error`; two-theme JSON → `rules` + `invalid_output`; no log detail contains the model's text.
- **storage fails** — `saveMap` throws; the promise rejects.
- **prompt contents** — user text contains `coding` and `games`, system text contains `json` and `vietnamese` (locale `vi`), neither contains `@`.

`npm run check` and `npm run build` both pass (144 tests, typecheck, lint).

## Docs to update

None.

## Test concerns

None.
