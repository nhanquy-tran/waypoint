# Design

## Data model
None new: a new row in `career_maps` (#10).

## Contracts
- `regenerateMapAction(repo, locale, { generate })`: reads `repo.quizAnswers()`; no answers → `{ ok: false, error: "no_answers" }` (the page links to `/discover`); a repository error → `{ ok: false, error: "unavailable" }`; otherwise `generate(answers, locale)` (the #25 flow, which uses the map quota and falls back to rules) → `{ ok: true, redirect: "/career-map" }`; a thrown generation error → `{ ok: false, error: "map_failed" }`.
- Because the flow falls back to rules when the quota is used up, the page shows `careerMap.rulesNotice` on the new map; no separate quota error is needed.
- The career map page shows a regenerate button (`careerMap.regenerate`) with the line `careerMap.regenerateLimit` (up to three maps a day).

## Failure modes
Every outcome is a redirect with a code; answers are never changed.

## Alternatives
Regenerating on every page load: burns the quota.

## ADR impact
Follows decision 0003.
