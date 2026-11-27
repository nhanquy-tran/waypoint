# admin-partner-views Specification

## Purpose
The admin overview with role management, and the partner's organisation and engagement view.

## Requirements

### Requirement: Admins see the numbers and can filter users and change roles
`AdminView` SHALL show the overview numbers, filter users by role and search, and give each user a role-change form with the current role selected.

#### Scenario: filtered users
File: `apps/web/src/components/admin-view.test.tsx`
- **GIVEN** locale `en`, an overview with student 3 and aiUsesToday 7, users Minh (student), Hoa (counselor, `hoa@school.edu.vn`) and Bao (partner), role filter `counselor` and query ` HOA `
- **WHEN** `AdminView` is rendered
- **THEN** the text contains `7` and `Hoa` but not `Minh` or `Bao`, and Hoa's form has the `counselor` option selected

#### Scenario: no users match
File: `apps/web/src/components/admin-view.test.tsx`
- **GIVEN** locale `vi` and query `zzz`
- **WHEN** `AdminView` is rendered
- **THEN** the text contains `t("vi", "admin.noUsers")`

### Requirement: Partners see their organisation and anonymous engagement
`PartnerView` SHALL show the organisation form (empty with an intro when there is none), each activity's saved, completed and student counts with a completion percentage, and the anonymity line.

#### Scenario: organisation with stats
File: `apps/web/src/components/partner-view.test.tsx`
- **GIVEN** locale `en`, organisation `Code Club Saigon`, and stats for `App Jam` with saved 4, completed 1, students 4, and `Robot Lab` with saved 0
- **WHEN** `PartnerView` is rendered
- **THEN** the name input holds `Code Club Saigon`, the text contains `App Jam`, `25` and `t("en", "partner.anonymous")`, and `Robot Lab` shows 0

#### Scenario: no organisation yet
File: `apps/web/src/components/partner-view.test.tsx`
- **GIVEN** locale `vi` and no organisation
- **WHEN** `PartnerView` is rendered
- **THEN** the text contains `t("vi", "partner.createIntro")` and the name input is empty
