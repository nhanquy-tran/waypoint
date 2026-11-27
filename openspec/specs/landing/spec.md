# landing Specification

## Purpose
The public landing page that explains the app and leads to sign-in, in English and Vietnamese.

## Requirements

### Requirement: The landing page explains the app and links to sign-in
`Landing` SHALL render the headline, a sub-headline, four features, four ordered how-it-works steps, a get-started link to `/login`, and footer links to `/about`, `/privacy` and `/terms`, all from the dictionary.

#### Scenario: English landing page
File: `apps/web/src/components/landing.test.tsx`
- **GIVEN** locale `en`
- **WHEN** `Landing` is rendered with `renderToStaticMarkup`
- **THEN** the text contains `t("en", "landing.headline")`, the four feature titles and four step titles from the dictionary, and the markup has links to `/login`, `/about`, `/privacy` and `/terms`

### Requirement: The page is fully translated
In Vietnamese every text on the page SHALL come from the Vietnamese dictionary, and the language link SHALL point to the other language.

#### Scenario: Vietnamese landing page
File: `apps/web/src/components/landing.test.tsx`
- **GIVEN** locale `vi`
- **WHEN** `Landing` is rendered
- **THEN** the text contains `t("vi", "landing.headline")` and `t("vi", "landing.getStarted")`, does not contain `t("en", "landing.getStarted")`, the root element has `lang="vi"`, and there is a link to `?lang=en`

#### Scenario: dictionary keys
File: `apps/web/src/components/landing.test.tsx`
- **GIVEN** the shared dictionary
- **WHEN** the `landing.` and `footer.` keys are read in both languages
- **THEN** each feature and step has a non-empty title and text in English and Vietnamese
