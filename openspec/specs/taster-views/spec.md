# taster-views Specification

## Purpose
The try-a-subject list and the single taster page with feedback.

## Requirements

### Requirement: The list links every taster
`TasterList` SHALL link all 12 tasters to `/try/<id>` with their title and five minutes.

#### Scenario: English list
File: `apps/web/src/components/taster-list.test.tsx`
- **GIVEN** locale `en`
- **WHEN** `TasterList` is rendered
- **THEN** there are 12 links starting with `/try/`, one is `/try/coding`, and the text contains every English taster title

### Requirement: A taster shows its content and, once checked, the score
`TasterView` SHALL show the read, the three questions, the try-at-home text and three feeling buttons, and when checked the score and which answers were right.

#### Scenario: checked with all correct in Vietnamese
File: `apps/web/src/components/taster-view.test.tsx`
- **GIVEN** locale `vi`, the `coding` taster, answers equal to its answer keys and `checked` true
- **WHEN** `TasterView` is rendered
- **THEN** the text contains the Vietnamese title and read, `3/3` and `t("vi", "try.correct")` three times, and there are links to `/activities` and `/try`

#### Scenario: not checked yet
File: `apps/web/src/components/taster-view.test.tsx`
- **GIVEN** locale `en` and the `maths` taster with no answers
- **WHEN** `TasterView` is rendered
- **THEN** every question prompt appears and the text does not contain `t("en", "try.score")`

#### Scenario: unknown taster
File: `apps/web/src/components/taster-view.test.tsx`
- **GIVEN** the id `cooking`
- **WHEN** `TasterView` is rendered
- **THEN** the text contains `t("en", "try.notFound")` and there is a link to `/try`
