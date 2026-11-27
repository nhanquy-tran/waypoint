# subject-tasters Specification

## Purpose
Twelve five-minute subject tasters with three questions each, and a checker for the answers.

## Requirements

### Requirement: One complete taster per interest
`TASTERS` SHALL hold 12 tasters whose ids are the quiz interest ids in quiz order, each with three valid questions and non-empty English and Vietnamese text as the design defines.

#### Scenario: catalogue shape
File: `packages/shared/src/tasters.test.ts`
- **GIVEN** `TASTERS` and the quiz `interests` options
- **WHEN** they are compared
- **THEN** the ids match in order, every taster has 3 questions, every choice answer is one of its options, every order answer is a permutation of its items, at least three tasters have an order question, every English read is 400–1200 characters, and no text is empty in either language

### Requirement: Answers are checked per question
`checkTaster` SHALL score one point per correct answer, require the exact order for order questions, count missing or wrongly shaped answers as incorrect, and throw `RangeError` for an unknown taster.

#### Scenario: all correct
File: `packages/shared/src/tasters.test.ts`
- **GIVEN** the `coding` taster and answers equal to its own answer keys
- **WHEN** `checkTaster("coding", answers)` is called
- **THEN** the score is 3 of 3 and every result is correct

#### Scenario: wrong order, missing and wrong shape
File: `packages/shared/src/tasters.test.ts`
- **GIVEN** a taster with an order question
- **WHEN** it is checked with that order answer reversed, another question missing, and a choice question answered with an array
- **THEN** the score is 0 and all three results are incorrect

#### Scenario: unknown taster
File: `packages/shared/src/tasters.test.ts`
- **GIVEN** the id `cooking`
- **WHEN** `checkTaster` is called
- **THEN** it throws a `RangeError`
