# Design

## Data model
None. Pure TypeScript in `packages/shared/src/rule-map.ts`.

## Contracts
- Input answers use the quiz option ids (#5): `{ interests: string[]; strengths: string[]; values: string[]; goals: string[] }` (other fields ignored). Locale `"en" | "vi"`; anything else is treated as `"en"`.
- `THEMES`, in this order, each with `id`, `interests` (ids), `axes` (from `radar.ts`), `values`, `goals`, and EN/VI `title`, `subjects` (2–6), `technicalSkills` (2–8), `softSkills` (2–8):

| id | interests | axes | values | goals |
|---|---|---|---|---|
| `stem-engineering` | maths, science, coding | Analytical, Technical | learning, impact | research, tech-career |
| `technology` | coding, maths | Technical, Analytical | independence, income | tech-career, own-business |
| `healthcare` | science, psychology | Analytical, Collaboration | helping-people, stability | help-community, study-abroad |
| `arts-creative` | design, music, writing | Creative, Communication | creativity, recognition | creative-work |
| `business` | business, languages | Leadership, Communication | income, independence | own-business, lead-team |
| `education-social` | psychology, languages, history | Communication, Collaboration | helping-people, impact | help-community, lead-team |
| `environment` | environment, science | Analytical, Collaboration | impact, learning | help-community, research |
| `media-communication` | writing, languages, design | Communication, Creative | creativity, recognition | creative-work, travel |

- Score per theme: 3 per chosen interest in its `interests`, plus 2 per chosen strength whose axis (radar mapping) is in its `axes`, plus 1 per chosen value in `values`, plus 1 per chosen goal in `goals`. Rank by score, ties in catalogue order; take the top three.
- `why` names, in the locale, the matching interests and strengths (labels from the quiz definition are not available here, so use the theme's own wording, for example "You enjoy coding and maths, and your strengths in analysis fit this theme."). Each `why` is 1–400 characters.
- `summary` in the locale says the map was made without AI, 1–600 characters.
- The result always passes `parseCareerMap`.

## Failure modes
None: no external calls. Empty answers still give a map (the first three themes in catalogue order).

## Alternatives
Showing an error when the AI fails: breaks decision 0003.

## ADR impact
Follows decision 0003.
