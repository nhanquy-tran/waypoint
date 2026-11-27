# skills-radar Specification

## Purpose
Computes the six-axis shape of a student's quiz answers and of their career themes, and the widest gaps between them.

## Requirements

### Requirement: The student's shape weighs strengths over interests
`studentShape` SHALL add 1 per chosen strength and 0.25 per chosen interest to its axis, ignore unknown ids, and scale every axis by the largest value, rounded to 2 decimals.

#### Scenario: strengths and interests combined
File: `packages/shared/src/radar.test.ts`
- **GIVEN** strengths `analysis`, `creativity`, `teamwork` and interests `coding`, `maths`
- **WHEN** `studentShape` is called
- **THEN** it returns Analytical 1, Creative 0.8, Collaboration 0.8, Technical 0.2, Communication 0 and Leadership 0

#### Scenario: nothing known
File: `packages/shared/src/radar.test.ts`
- **GIVEN** strengths `["juggling"]` and no interests
- **WHEN** `studentShape` is called
- **THEN** every axis is 0

### Requirement: The themes' shape counts the axes they need
`themeShape` SHALL count each axis across all themes and scale by the largest count, rounded to 2 decimals, and SHALL return all zeros for no themes.

#### Scenario: three themes
File: `packages/shared/src/radar.test.ts`
- **GIVEN** themes with axes `[Analytical, Technical]`, `[Technical]` and `[Creative, Communication]`
- **WHEN** `themeShape` is called
- **THEN** it returns Technical 1, Analytical 0.5, Creative 0.5, Communication 0.5, Leadership 0 and Collaboration 0

### Requirement: Gaps list where the themes reach further
`compareShapes` SHALL return at most three positive gaps (theme minus student), largest first, ties in axis order, rounded to 2 decimals.

#### Scenario: the widest gaps
File: `packages/shared/src/radar.test.ts`
- **GIVEN** the student shape and the theme shape of the two scenarios above
- **WHEN** `compareShapes` is called
- **THEN** the gaps are Technical 0.8 then Communication 0.5

#### Scenario: no gap
File: `packages/shared/src/radar.test.ts`
- **GIVEN** a student shape of 1 on every axis and any theme shape
- **WHEN** `compareShapes` is called
- **THEN** the gaps list is empty
