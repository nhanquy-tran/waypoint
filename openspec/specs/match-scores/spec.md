# match-scores Specification

## Purpose
Scores how similar two students are and how well their strengths complement each other, for sorting LinkUp suggestions.

## Requirements

### Requirement: Similar and complementary scores
`matchScores` SHALL return `similar` from shared themes (60 %) and shared interests (40 %) by Jaccard overlap, and `complementary` as the average share of each student's gaps (axes below 0.5) that the other covers (0.5 or more), both rounded to integers from 0 to 100.

#### Scenario: two different students
File: `packages/shared/src/match.test.ts`
- **GIVEN** A with themes `technology`, `stem-engineering`, `business`, interests `coding`, `maths`, shape Analytical 1, Technical 1, Creative 0, Communication 0.2, Leadership 0, Collaboration 0.4, and B with themes `technology`, `arts-creative`, `business`, interests `coding`, `design`, shape Creative 1, Communication 0.8, Analytical 0.3, Technical 0.6, Leadership 0.2, Collaboration 0.5
- **WHEN** `matchScores(A, B)` and `matchScores(B, A)` are called
- **THEN** both return similar 43 and complementary 63

#### Scenario: the same student twice
File: `packages/shared/src/match.test.ts`
- **GIVEN** A from the scenario above
- **WHEN** `matchScores(A, A)` is called
- **THEN** it returns similar 100 and complementary 0

#### Scenario: empty profiles
File: `packages/shared/src/match.test.ts`
- **GIVEN** two students with no themes, no interests and an empty shape
- **WHEN** `matchScores` is called
- **THEN** it returns similar 0 and complementary 0
