# Design

## Data model
None new. Writes go through `deps.saveMap`, which a later change maps to an insert into `public.career_maps` (#10).

## Contracts
- `type Deps = { consumeMapQuota(): Promise<number>; callModel(req: { system: string; user: string }): Promise<string>; saveMap(source: "ai" | "rules", map: CareerMap): Promise<void>; log(event: string, detail: string): void }`.
- `buildCareerMapPrompt(answers: QuizAnswers, locale: "en" | "vi"): { system: string; user: string }`:
  - `system` asks for JSON only, matching the `CareerMap` shape (three ranked themes, field limits, axes from `AXES`), written in English or Vietnamese per the locale, exploratory and never a prediction.
  - `user` lists the answers by option id, plus interest notes. It contains nothing else (no name, email or campus: decision 0002).
- `generateCareerMap(deps, answers, locale): Promise<{ source: "ai" | "rules"; map: CareerMap }>`:
  1. `consumeMapQuota()`; if it throws, use rules (log `quota`).
  2. `callModel(prompt)`; if it throws, use rules (log `model_error`).
  3. Take the text between the first `{` and the last `}` and `JSON.parse` it, then `parseCareerMap`; on any failure use rules (log `invalid_output` with the parse error, never the raw text).
  4. Otherwise `saveMap("ai", map)`.
  - Rules: `buildRuleBasedMap(answers, locale)` then `saveMap("rules", map)`.
  - If `saveMap` throws, the error propagates (the caller shows a retry); a map that was not stored is never returned.

## Failure modes
Quota, model and output failures fall back to rules; only a storage failure is an error.

## Alternatives
Retrying the model: doubles cost and latency; the fallback already gives a useful map.

## ADR impact
Implements decision 0003; follows 0002 (no identifiers in prompts).
