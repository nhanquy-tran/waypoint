# career-map-output Specification

## Purpose
Validates a career map produced by the AI before it is stored or shown.

## Requirements

### Requirement: A well-formed map is accepted and normalised
`parseCareerMap` SHALL accept a summary and exactly three themes ranked 1, 2 and 3 with distinct kebab-case ids and the fields and limits of the design, SHALL trim strings, drop unknown keys and return the themes sorted by rank.

#### Scenario: valid map given out of order with an extra key
File: `packages/shared/src/career-map.test.ts`
- **GIVEN** a valid map whose themes are listed with ranks 3, 1, 2, whose summary is `"  You like building things.  "`, and with an extra top-level key `model`
- **WHEN** `parseCareerMap` is called
- **THEN** it returns ok, the themes are in rank order 1, 2, 3, the summary is `You like building things.` and there is no `model` key

### Requirement: Malformed maps are rejected without throwing
`parseCareerMap` SHALL return `ok: false` with an error naming the failing path for any input that breaks the design, and SHALL never throw.

#### Scenario: wrong number of themes
File: `packages/shared/src/career-map.test.ts`
- **GIVEN** an otherwise valid map with two themes
- **WHEN** `parseCareerMap` is called
- **THEN** it returns `ok: false` and the error mentions `themes`

#### Scenario: duplicate rank, bad id and unknown axis
File: `packages/shared/src/career-map.test.ts`
- **GIVEN** three maps that are valid except, in turn, two themes with rank 1, a theme id `Data Science`, and a theme axis `Musical`
- **WHEN** `parseCareerMap` is called on each
- **THEN** each returns `ok: false`

#### Scenario: limits on lists and text
File: `packages/shared/src/career-map.test.ts`
- **GIVEN** three maps that are valid except, in turn, seven subjects, an empty `why` after trimming, and a 61-character soft skill
- **WHEN** `parseCareerMap` is called on each
- **THEN** each returns `ok: false`

#### Scenario: not JSON-like input
File: `packages/shared/src/career-map.test.ts`
- **GIVEN** the inputs `null`, `"map"` and `[]`
- **WHEN** `parseCareerMap` is called on each
- **THEN** each returns `ok: false` without throwing
