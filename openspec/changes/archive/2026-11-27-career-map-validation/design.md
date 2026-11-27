# Design

## Data model
None. Pure TypeScript; the stored map (a later change) uses this type.

## Contracts
- `CareerTheme = { rank: 1 | 2 | 3; id: string; title: string; why: string; subjects: string[]; technicalSkills: string[]; softSkills: string[]; axes: Axis[] }` (`Axis` from `radar.ts`).
- `CareerMap = { summary: string; themes: [CareerTheme, CareerTheme, CareerTheme] }`, themes sorted by rank.
- Limits after trimming: `summary` 1–600 characters; `id` lowercase kebab-case 1–40 (`^[a-z0-9]+(-[a-z0-9]+)*$`); `title` 1–80; `why` 1–400; `subjects` 1–6 items; `technicalSkills` and `softSkills` 1–8 items each; every list item 1–60 characters; `axes` 1–3 distinct values from `AXES`.
- Exactly three themes with ranks 1, 2 and 3 once each and distinct ids. Unknown keys are dropped. Strings are trimmed.
- `parseCareerMap(input: unknown)`: `{ ok: true; value: CareerMap }` or `{ ok: false; error: string }` where `error` names the first failing path (for logs, never shown to students). Use zod.

## Failure modes
Any failure returns `ok: false`; it never throws, so the caller falls back to the rule-based map.

## Alternatives
Accepting partial maps and filling gaps: hides model mistakes; a clean reject plus the fallback is simpler.

## ADR impact
Follows decision 0003.
