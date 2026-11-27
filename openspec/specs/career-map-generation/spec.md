# career-map-generation Specification

## Purpose
Turns a student's quiz answers into a stored career map, from the AI when possible and from rules otherwise.

## Requirements

### Requirement: A valid AI answer is stored as an AI map
When the quota allows, the model answers and its JSON passes `parseCareerMap`, `generateCareerMap` SHALL store and return that map with source `ai`.

#### Scenario: AI map with text around the JSON
File: `apps/web/src/lib/career-map/generate.test.ts`
- **GIVEN** fakes where the quota returns 2 and the model returns `Here you go: ` followed by a valid map JSON
- **WHEN** `generateCareerMap` is called with locale `en`
- **THEN** `saveMap` is called once with `ai` and the parsed map, and the result has source `ai`

### Requirement: Any AI failure falls back to the rule-based map
When the quota call throws, the model call throws, or the output is not a valid map, the flow SHALL store and return `buildRuleBasedMap(answers, locale)` with source `rules`, and SHALL log the reason without the model's raw text.

#### Scenario: quota exceeded
File: `apps/web/src/lib/career-map/generate.test.ts`
- **GIVEN** fakes where the quota throws `ai_quota_exceeded`
- **WHEN** `generateCareerMap` is called
- **THEN** the model is not called, `saveMap` gets `rules` with the rule-based map, and `log` gets `quota`

#### Scenario: model error and invalid output
File: `apps/web/src/lib/career-map/generate.test.ts`
- **GIVEN** one run where the model throws and one where it returns a map with two themes
- **WHEN** `generateCareerMap` is called for each
- **THEN** both store and return source `rules`, the logs are `model_error` and `invalid_output`, and no log detail contains the model's text

### Requirement: Nothing unsaved is returned
If storing the map fails, the flow SHALL reject with that error.

#### Scenario: storage fails
File: `apps/web/src/lib/career-map/generate.test.ts`
- **GIVEN** fakes where `saveMap` throws
- **WHEN** `generateCareerMap` is called
- **THEN** the promise rejects

### Requirement: The prompt carries answers only
`buildCareerMapPrompt` SHALL include every chosen option id and interest note, SHALL ask for JSON in the requested language, and SHALL not include anything else about the student.

#### Scenario: prompt contents
File: `apps/web/src/lib/career-map/generate.test.ts`
- **GIVEN** answers with interests `coding` and note `games`, and locale `vi`
- **WHEN** `buildCareerMapPrompt` is called
- **THEN** the user text contains `coding` and `games`, the system text asks for JSON and for Vietnamese, and neither text contains `@`
