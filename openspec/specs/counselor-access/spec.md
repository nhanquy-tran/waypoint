# counselor-access Specification

## Purpose
Lets counselors read the profiles, career maps and saved activities of students on their own campus, and nothing else.

## Requirements

### Requirement: Counselors see students of their campus
A counselor with a campus SHALL read the profiles, career maps and saved activities of students on that campus, and SHALL not see students of other campuses or other staff.

#### Scenario: same campus and other campus
File: `supabase/tests/counselor-access.test.ts`
- **GIVEN** counselor Hoa and students Minh on campus `Times City`, student Lan on `Ocean Park`, each student with a career map and a saved activity
- **WHEN** Hoa selects profiles, career maps and saved activities
- **THEN** she sees her own profile and Minh's, Minh's map and Minh's saved activity, and nothing of Lan

#### Scenario: counselor without a campus
File: `supabase/tests/counselor-access.test.ts`
- **GIVEN** counselor Hoa with no campus and student Minh with no campus
- **WHEN** Hoa selects profiles
- **THEN** she sees only her own profile

### Requirement: Private data stays private
Counselors SHALL not read students' reflections, quiz responses or AI usage, and SHALL not change students' rows.

#### Scenario: private tables and writes
File: `supabase/tests/counselor-access.test.ts`
- **GIVEN** counselor Hoa and student Minh on the same campus, Minh with a reflection, quiz answers and one AI chat use
- **WHEN** Hoa selects reflections, quiz responses and AI usage, and updates Minh's display name
- **THEN** the selects return no rows and the update changes no row

### Requirement: Students gain nothing
A student SHALL still see only their own profile, maps and saved activities.

#### Scenario: student on the same campus
File: `supabase/tests/counselor-access.test.ts`
- **GIVEN** students Minh and Lan on campus `Times City`
- **WHEN** Minh selects profiles and career maps
- **THEN** he sees only his own rows

### Requirement: Staff cannot change their own campus
A counselor, partner or admin SHALL not change the campus on their own profile (SQLSTATE 42501); students MAY change theirs, and the service role SHALL set any user's campus.

#### Scenario: staff cannot move their own campus
File: `supabase/tests/counselor-access.test.ts`
- **GIVEN** counselor Hoa on `Times City` and student Minh
- **WHEN** Hoa sets her campus to `Ocean Park`, Minh sets his campus to `Ocean Park`, and the service role sets Hoa's campus to `Ocean Park`
- **THEN** Hoa's update fails with SQLSTATE 42501 and the other two succeed
