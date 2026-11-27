# Design

## Data model
None. Pure TypeScript; nothing is stored here.

## Contracts
Question ids and option ids are fixed; other changes (radar, rule-based map, storage) rely on them.

| Question id | Kind | Pick | Option ids |
|---|---|---|---|
| `interests` | multi | 1–3 | `maths`, `science`, `writing`, `history`, `design`, `music`, `coding`, `sport`, `business`, `languages`, `environment`, `psychology` |
| `strengths` | multi | 1–3 | `analysis`, `problem-solving`, `research`, `creativity`, `communication`, `presenting`, `empathy`, `teamwork`, `leadership`, `organisation`, `technical`, `making` |
| `team` | single | 1 | `plan`, `ideas`, `support`, `build`, `check` |
| `style` | single | 1 | `planner`, `flexible`, `deadline`, `steady` |
| `values` | multi | 1–3 | `helping-people`, `creativity`, `stability`, `income`, `independence`, `learning`, `impact`, `recognition` |
| `goals` | multi | 1–3 | `study-abroad`, `own-business`, `research`, `help-community`, `creative-work`, `tech-career`, `lead-team`, `travel` |

- Each question and option has `label: { en: string; vi: string }`, both non-empty. Interest labels in English: Mathematics & Logic, Science & Experiments, Literature & Writing, History & Social Studies, Art & Design, Music & Performance, Technology & Coding, Sports & Physical Activities, Business & Economics, Languages & Communication, Environmental Studies, Psychology & Human Behavior.
- `QuizAnswers = { interests: string[]; interestNotes: Record<string, string>; strengths: string[]; team: string; style: string; values: string[]; goals: string[] }`.
- `validateAnswers(input: unknown)` returns `{ ok: true; value: QuizAnswers }` or `{ ok: false; errors: Partial<Record<QuestionId | "interestNotes", "required" | "too_many" | "unknown_option" | "duplicate" | "invalid">> }`, one code per question.
- Multi: missing or empty is `required`; more than 3 is `too_many`; an id not in the list is `unknown_option`; a repeated id is `duplicate`. Single: missing is `required`, unknown is `unknown_option`.
- `interestNotes` is optional (default `{}`); every key must be a chosen interest and every value at most 200 characters after trimming, else `invalid`. Notes are trimmed and empty notes dropped.

## Failure modes
None: no external calls; invalid input returns errors, never throws.

## Alternatives
Free-text questions: harder to score and to translate; fixed options keep the map deterministic.

## ADR impact
Follows decision 0005 (both languages).
