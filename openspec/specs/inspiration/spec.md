# inspiration Specification

## Purpose
Real people working in each career theme, and a gallery filtered by a student's themes.

## Requirements

### Requirement: Two people per theme from both regions
`PEOPLE` SHALL hold 16 people, two for each rule-based theme, with at least one from Vietnam and five international, https links, and non-empty text in both languages with English stories of at most 200 characters.

#### Scenario: catalogue shape
File: `packages/shared/src/inspiration.test.ts`
- **GIVEN** `PEOPLE` and the rule-based themes
- **WHEN** they are compared
- **THEN** each theme has exactly two people, ids are unique, the region counts meet the minimums, every link starts with `https://`, and no text is empty

### Requirement: People follow the student's themes
`peopleForThemes` SHALL return the people of the given themes in the order of the themes, and everyone for an empty list.

#### Scenario: ordering and empty list
File: `packages/shared/src/inspiration.test.ts`
- **GIVEN** the themes `technology` and `healthcare`, and then no themes
- **WHEN** `peopleForThemes` is called
- **THEN** the first result is the two technology people followed by the two healthcare people, and the second is all 16

### Requirement: The gallery shows cards with safe external links
`InspirationGallery` SHALL render a card per matching person with links that open in a new tab safely, and the external-links note.

#### Scenario: Vietnamese gallery
File: `apps/web/src/components/inspiration-gallery.test.tsx`
- **GIVEN** locale `vi` and themes `arts-creative`
- **WHEN** the gallery is rendered
- **THEN** there are two cards with links that have `target="_blank"` and `rel="noopener noreferrer"`, and the text contains `t("vi", "inspo.externalNote")`
