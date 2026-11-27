# auth-guard Specification

## Purpose
Decides, before a page loads, whether to allow it, send the visitor to sign in, or send them back to the dashboard.

## Requirements

### Requirement: Public pages are open and app pages need a user
`guardDecision` SHALL allow public paths for everyone and SHALL redirect signed-out visitors of app and staff paths to `/login` with the path as `next`.

#### Scenario: signed out
File: `apps/web/src/lib/auth/guard.test.ts`
- **GIVEN** no user
- **WHEN** `guardDecision` is called for `/`, `/privacy`, `/api/quiz-chat`, `/auth/callback`, `/career-map`, and `/counselor/students/1`
- **THEN** the first four are allowed, `/career-map` redirects to `/login?next=%2Fcareer-map`, and the counselor path redirects to `/login?next=%2Fcounselor%2Fstudents%2F1`

### Requirement: Staff areas need the right role
`/counselor` SHALL allow counselors and admins, `/partner` partners and admins, `/admin` admins, and SHALL send other signed-in users to `/dashboard`.

#### Scenario: roles
File: `apps/web/src/lib/auth/guard.test.ts`
- **GIVEN** users with roles student, counselor, partner and admin
- **WHEN** each visits `/counselor`, `/partner/activities` and `/admin`
- **THEN** the student is redirected to `/dashboard` from all three, the counselor is allowed only on `/counselor`, the partner only on `/partner/activities`, and the admin on all three

### Requirement: Signed-in users skip the login page
A signed-in user visiting `/login` SHALL be sent to `/dashboard`, and SHALL be allowed on app pages.

#### Scenario: signed in
File: `apps/web/src/lib/auth/guard.test.ts`
- **GIVEN** a student
- **WHEN** `guardDecision` is called for `/login` and `/progress`
- **THEN** `/login` redirects to `/dashboard` and `/progress` is allowed
