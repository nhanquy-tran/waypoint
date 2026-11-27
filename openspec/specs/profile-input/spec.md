# profile-input Specification

## Purpose
Validates the profile a student enters in settings: display name, campus, grade and language.

## Requirements

### Requirement: A valid profile is normalised
`validateProfile` SHALL accept a display name of 1–80 characters after trimming, a campus from the fixed list, a grade from 6 to 12 given as a number or numeric string, and the language `en` or `vi`, and SHALL return the trimmed name and the grade as a number.

#### Scenario: valid input with a numeric string grade
File: `packages/shared/src/profile.test.ts`
- **GIVEN** display name `"  Minh  "`, campus `Times City`, grade `"10"` and language `vi`
- **WHEN** `validateProfile` is called
- **THEN** it returns ok with display name `Minh`, campus `Times City`, grade `10` and language `vi`

### Requirement: Invalid fields are reported one code each
`validateProfile` SHALL return one error code per failing field: `required` when missing or empty after trimming, `too_long` for a name over 80 characters, `invalid` for an unknown campus or language or a grade that is not a whole number from 6 to 12.

#### Scenario: every field invalid
File: `packages/shared/src/profile.test.ts`
- **GIVEN** display name `"   "`, campus `Hanoi`, grade `13` and language `fr`
- **WHEN** `validateProfile` is called
- **THEN** it returns errors `displayName: required`, `campus: invalid`, `grade: invalid`, `language: invalid`

#### Scenario: long name, fractional grade and missing campus
File: `packages/shared/src/profile.test.ts`
- **GIVEN** an 81-character display name, grade `9.5`, language `en` and no campus
- **WHEN** `validateProfile` is called
- **THEN** it returns errors `displayName: too_long`, `grade: invalid`, `campus: required` and no language error

#### Scenario: input that is not an object
File: `packages/shared/src/profile.test.ts`
- **GIVEN** the input `null`
- **WHEN** `validateProfile` is called
- **THEN** it returns errors `required` for all four fields
