# career-map Specification

## Purpose
Builds a career map from quiz answers without AI, used whenever the AI map is not available.

## Requirements

### Requirement: Themes are ranked by a fixed score
`buildRuleBasedMap` SHALL score each catalogue theme by 3 per matching interest, 2 per strength whose axis the theme needs, and 1 per matching value or goal, SHALL rank by score with ties in catalogue order, and SHALL return the top three as ranks 1, 2 and 3.

#### Scenario: a technical student
File: `packages/shared/src/rule-map.test.ts`
- **GIVEN** interests `coding`, `maths`, strengths `technical`, `analysis`, values `independence`, goals `tech-career`
- **WHEN** `buildRuleBasedMap` is called with locale `en`
- **THEN** the themes are `technology` (score 12), `stem-engineering` (11) and `healthcare` (2, ahead of `environment` by catalogue order) in that order

#### Scenario: a creative student
File: `packages/shared/src/rule-map.test.ts`
- **GIVEN** interests `design`, `music`, strengths `creativity`, `presenting`, values `creativity`, goals `creative-work`
- **WHEN** `buildRuleBasedMap` is called with locale `en`
- **THEN** the themes are `arts-creative` (score 12), `media-communication` (9) and `business` (2, ahead of `education-social` by catalogue order) in that order

#### Scenario: empty answers
File: `packages/shared/src/rule-map.test.ts`
- **GIVEN** no interests, strengths, values or goals
- **WHEN** `buildRuleBasedMap` is called
- **THEN** the themes are `stem-engineering`, `technology` and `healthcare`

### Requirement: The map is valid and in the student's language
The result SHALL pass `parseCareerMap`, SHALL use each theme's catalogue axes, and SHALL be written in the requested locale, falling back to English for an unknown locale.

#### Scenario: valid in both languages
File: `packages/shared/src/rule-map.test.ts`
- **GIVEN** the technical student's answers
- **WHEN** `buildRuleBasedMap` is called with `en`, with `vi` and with `fr`
- **THEN** all three pass `parseCareerMap`, the `vi` titles differ from the `en` titles, the `fr` map equals the `en` map, and the first theme's axes are `Technical` and `Analytical`
