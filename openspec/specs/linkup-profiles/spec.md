# linkup-profiles Specification

## Purpose
A student's LinkUp profile and the directory of visible profiles other students can browse, without emails.

## Requirements

### Requirement: Students edit their own LinkUp profile
A student SHALL create and update their own profile, visible by default, with the field limits of the design, and SHALL not read or change anyone else's row directly.

#### Scenario: create, edit and limits
File: `supabase/tests/linkup-profiles.test.ts`
- **GIVEN** student Minh
- **WHEN** Minh inserts a profile looking for `A designer for a study app`, then updates the project, then inserts nine interests
- **THEN** his profile is visible with the new project, and the nine-interest write fails with SQLSTATE 23514

#### Scenario: no direct access to others
File: `supabase/tests/linkup-profiles.test.ts`
- **GIVEN** Minh and Lan both have profiles
- **WHEN** Minh selects all LinkUp profiles and updates Lan's
- **THEN** he sees only his own row and the update changes no row

### Requirement: The directory shows visible students without email
`linkup_directory()` SHALL return visible profiles of students other than the caller with name, campus and grade, SHALL never return an email, and SHALL refuse signed-out callers.

#### Scenario: visible, hidden and staff
File: `supabase/tests/linkup-profiles.test.ts`
- **GIVEN** students Minh (visible), Lan (visible) and Tuan (hidden), and counselor Hoa with a profile
- **WHEN** Minh calls `linkup_directory()`
- **THEN** only Lan is returned with her name, campus and grade, and the result has no `email` column

#### Scenario: hiding and anonymous
File: `supabase/tests/linkup-profiles.test.ts`
- **GIVEN** Lan is visible
- **WHEN** Lan sets `visible` false, Minh calls `linkup_directory()`, and an anonymous caller calls it
- **THEN** Minh gets no rows and the anonymous call fails with SQLSTATE 42501
