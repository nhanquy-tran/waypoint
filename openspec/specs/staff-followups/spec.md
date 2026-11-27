# staff-followups Specification

## Purpose
The admin user list and the fixes that make the staff forms report what really happened.

## Requirements

### Requirement: Admins list users with filters
`admin_list_users` SHALL return users filtered by role and by name or email, ordered by name, at most 200, and SHALL refuse non-admins.

#### Scenario: list, filter and refuse
File: `supabase/tests/admin-list-users.test.ts`
- **GIVEN** admin An, counselor Hoa (`hoa@school.edu.vn`), students Minh and Lan
- **WHEN** An calls `admin_list_users()`, then `admin_list_users('HOA')`, then `admin_list_users('', 'student')`, and Minh calls `admin_list_users()`
- **THEN** An gets 4 rows ordered by name, then only Hoa, then Lan and Minh; Minh's call fails with SQLSTATE 42501

### Requirement: Updates that change nothing are not reported as success
Organisation and partner activity updates SHALL return `not_found` when no row was updated.

#### Scenario: update with no matching row
File: `apps/web/src/lib/actions/staff.test.ts`
- **GIVEN** a fake client whose update on `organisations` returns no rows
- **WHEN** a valid organisation form with an `id` is posted
- **THEN** the result is `not_found`

### Requirement: Redirect paths use only valid ids
`isUuid` SHALL accept only canonical uuids.

#### Scenario: uuid check
File: `apps/web/src/lib/actions/staff.test.ts`
- **GIVEN** `3f2a1c9e-8b7d-4e6f-9a0b-1c2d3e4f5a6b`, `../admin` and an empty string
- **WHEN** `isUuid` is called on each
- **THEN** it returns true, false and false
