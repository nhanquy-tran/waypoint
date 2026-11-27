# quiz Specification

## Purpose
Defines the six Discover quiz questions and validates a complete set of answers.

## Requirements

### Requirement: Six fixed questions in both languages
`QUESTIONS` SHALL list, in order, `interests`, `strengths`, `team`, `style`, `values` and `goals` with the option ids of the design, and every question and option SHALL have a non-empty English and Vietnamese label.

#### Scenario: question order, option counts and labels
File: `packages/shared/src/quiz.test.ts`
- **GIVEN** `QUESTIONS`
- **WHEN** it is read
- **THEN** the ids are in the order above, the option counts are 12, 12, 5, 4, 8 and 8, `coding` is labelled `Technology & Coding` in English, and no label is empty in either language

### Requirement: A complete answer set is accepted and normalised
`validateAnswers` SHALL accept one to three distinct known options for each multi question, exactly one known option for each single question, and optional notes on chosen interests of at most 200 characters, trimming notes and dropping empty ones.

#### Scenario: valid answers with a note
File: `packages/shared/src/quiz.test.ts`
- **GIVEN** interests `coding` and `maths` with note `coding: "  games  "` and `maths: " "`, strengths `analysis`, team `build`, style `planner`, values `learning` and `income`, goals `tech-career`
- **WHEN** `validateAnswers` is called
- **THEN** it returns ok with the same choices and `interestNotes` equal to `{ coding: "games" }`

### Requirement: Each invalid question gets one error code
`validateAnswers` SHALL report `required`, `too_many`, `unknown_option`, `duplicate` or `invalid` per question as the design defines.

#### Scenario: limits and unknown options
File: `packages/shared/src/quiz.test.ts`
- **GIVEN** four interests, strengths `analysis` twice, team `boss`, no style, values `[]`, goals `travel`
- **WHEN** `validateAnswers` is called
- **THEN** the errors are `interests: too_many`, `strengths: duplicate`, `team: unknown_option`, `style: required`, `values: required` and there is no `goals` error

#### Scenario: a note on an interest that was not chosen
File: `packages/shared/src/quiz.test.ts`
- **GIVEN** otherwise valid answers with interests `music` and a note for `sport`
- **WHEN** `validateAnswers` is called
- **THEN** it returns the error `interestNotes: invalid`

#### Scenario: input that is not an object
File: `packages/shared/src/quiz.test.ts`
- **GIVEN** the input `"hello"`
- **WHEN** `validateAnswers` is called
- **THEN** every question has the error `required`
