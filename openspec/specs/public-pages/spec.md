# public-pages Specification

## Purpose
The public about, privacy and terms pages in English and Vietnamese.

## Requirements

### Requirement: Each page shows its sections in order
`PublicPage` SHALL render the page title and its sections in the order of the design, each from the dictionary, with the update date and a link home.

#### Scenario: privacy in English
File: `apps/web/src/components/public-page.test.tsx`
- **GIVEN** locale `en` and page `privacy`
- **WHEN** `PublicPage` is rendered
- **THEN** the section titles appear in the order collect, use, who, ai, keep, rights, contact, the text contains `Anthropic`, `Delete my account` and `28/11/2026`, and there is a link to `/`

#### Scenario: about and terms in Vietnamese
File: `apps/web/src/components/public-page.test.tsx`
- **GIVEN** locale `vi`
- **WHEN** `PublicPage` is rendered for `about` and for `terms`
- **THEN** each contains its Vietnamese title from the dictionary and none contains its English title

### Requirement: Both languages are complete
Every `about.`, `privacy.`, `terms.` and `public.` key SHALL have a non-empty English and Vietnamese value.

#### Scenario: dictionary keys
File: `apps/web/src/components/public-page.test.tsx`
- **GIVEN** the shared dictionary
- **WHEN** those keys are read
- **THEN** none is missing or empty in either language
