# regenerate-map Specification

## Purpose
Regenerates a student's career map from their saved answers.

## Requirements

### Requirement: Regenerating uses the saved answers and lands on the map
`regenerateMapAction` SHALL generate a new map from the saved answers in the student's language and redirect to `/career-map`.

#### Scenario: regenerate
File: `apps/web/src/lib/actions/regenerate.test.ts`
- **GIVEN** a fake repository with saved answers and a fake `generate`
- **WHEN** `regenerateMapAction` is called with locale `vi`
- **THEN** `generate` received those answers and `vi`, and the result redirects to `/career-map`

### Requirement: Clear errors without answers or when generation fails
The action SHALL return `no_answers` when there are none, `unavailable` when the repository fails, and `map_failed` when generation throws, without changing anything.

#### Scenario: errors
File: `apps/web/src/lib/actions/regenerate.test.ts`
- **GIVEN** a repository with no answers, one that returns `unavailable`, and one with answers but a `generate` that throws
- **WHEN** `regenerateMapAction` is called on each
- **THEN** the results are `no_answers` (generate not called), `unavailable`, and `map_failed`
