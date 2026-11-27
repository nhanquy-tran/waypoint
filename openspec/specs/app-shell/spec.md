# app-shell Specification

## Purpose
The signed-in navigation: student pages for everyone, staff areas by role, language switch and sign out.

## Requirements

### Requirement: Links depend on the role
`navItems` SHALL return the eight student links in order for every role, plus counselor for counselors and admins, partner for partners and admins, and admin for admins.

#### Scenario: each role
File: `apps/web/src/lib/nav.test.ts`
- **GIVEN** the roles student, counselor, partner, admin and `guest`
- **WHEN** `navItems` is called for each
- **THEN** the link counts are 8, 9, 9, 11 and 8, the first link is always `/dashboard`, and the admin list ends with `/counselor`, `/partner`, `/admin`

### Requirement: The shell marks the current page and offers language and sign out
`AppNav` SHALL render the links with dictionary text, mark the current page with `aria-current="page"`, show the name, link to the other language and post sign-out to `/auth/signout`.

#### Scenario: counselor on a sub-page in Vietnamese
File: `apps/web/src/components/app-nav.test.tsx`
- **GIVEN** locale `vi`, role `counselor`, name `Hoa` and current path `/counselor/students`
- **WHEN** `AppNav` is rendered
- **THEN** the text contains `Hoa`, `t("vi", "nav.counselor")` and `t("vi", "nav.signOut")`, only the `/counselor` link has `aria-current="page"`, there is a link to `?lang=en`, and a form posts to `/auth/signout`

#### Scenario: student has no staff links
File: `apps/web/src/components/app-nav.test.tsx`
- **GIVEN** role `student` and locale `en`
- **WHEN** `AppNav` is rendered
- **THEN** there are no links to `/counselor`, `/partner` or `/admin`
