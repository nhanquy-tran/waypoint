# linkup-view Specification

## Purpose
The LinkUp page view: ranked suggestions, intro requests in and out, and the student's own LinkUp profile.

## Requirements

### Requirement: Suggestions are ranked by the chosen score
`rankSuggestions` SHALL sort peers by the similar or complementary score, highest first, ties by name, drop zero scores and keep at most 20.

#### Scenario: two lists from the same peers
File: `apps/web/src/lib/linkup/suggestions.test.ts`
- **GIVEN** me with themes `technology`, `stem-engineering`, `business`, interests `coding`, `maths` and shape Analytical 1, Technical 1 (other axes 0); peer An with my exact profile; peer Binh with themes `arts-creative`, `media-communication`, `education-social`, interests `design`, shape Creative 1, Communication 1 (other axes 0); peer Chi with nothing in common and an all-zero shape
- **WHEN** `rankSuggestions` is called with `similar` and with `complementary`
- **THEN** the similar list is An only, and the complementary list starts with Binh and does not contain An

### Requirement: Emails appear only for accepted requests
`LinkUpView` SHALL show another student's email only on an accepted request.

#### Scenario: received requests
File: `apps/web/src/components/linkup-view.test.tsx`
- **GIVEN** locale `en`, tab `received`, an accepted request from Lan with email `lan@school.edu.vn`, and a pending request from Tuan carrying email `tuan@school.edu.vn`
- **WHEN** `LinkUpView` is rendered
- **THEN** the text contains `lan@school.edu.vn` but not `tuan@school.edu.vn`, and Tuan's request has accept and decline buttons

### Requirement: Tabs, suggestions and the profile form
The view SHALL show the five tabs with the current one marked, ranked suggestions with a request form, empty texts, and the profile form with the privacy line.

#### Scenario: suggestions in Vietnamese
File: `apps/web/src/components/linkup-view.test.tsx`
- **GIVEN** locale `vi`, tab `complementary` and the peers above
- **WHEN** `LinkUpView` is rendered
- **THEN** the `complementary` tab has `aria-current="page"`, Binh's name and `t("vi", "linkup.match")` appear, and there is a form with inputs named `topic` and `message`

#### Scenario: profile tab and empty lists
File: `apps/web/src/components/linkup-view.test.tsx`
- **GIVEN** locale `en`, tab `profile`, and then tab `sent` with no requests
- **WHEN** `LinkUpView` is rendered for each
- **THEN** the first has a checkbox for being visible and `t("en", "linkup.privacy")`, and the second shows `t("en", "linkup.noRequests")`
