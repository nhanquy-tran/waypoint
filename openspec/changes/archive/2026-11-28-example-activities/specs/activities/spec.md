## ADDED Requirements

### Requirement: Twelve example activities are seeded
After migrations the catalogue SHALL contain the 12 example activities of the design, each marked `is_example`, with a valid category, a non-empty summary of at most 200 characters, and 2 or 3 skills; applying the seed again SHALL add no rows.

#### Scenario: seeded catalogue
File: `supabase/tests/example-activities.test.ts`
- **GIVEN** a freshly migrated database and student Minh
- **WHEN** Minh selects all activities
- **THEN** there are 12, all with `is_example` true, one titled `Reading Buddies` in category `service`, and every summary is 1–200 characters

#### Scenario: running the seed twice
File: `supabase/tests/example-activities.test.ts`
- **GIVEN** a freshly migrated database
- **WHEN** the seed migration file is executed again as the service role
- **THEN** there are still 12 activities

## MODIFIED Requirements

### Requirement: Signed-in users read the catalogue; only the server writes it
Authenticated users SHALL read every activity, anonymous callers SHALL read none, and only the service role SHALL insert or change activities.

#### Scenario: reading and writing the catalogue
File: `supabase/tests/activities.test.ts`
- **GIVEN** two activities inserted by the service role and student Minh
- **WHEN** Minh selects all activities, Minh inserts an activity, and an anonymous caller selects all activities
- **THEN** Minh sees both inserted activities among the catalogue, Minh's insert fails with SQLSTATE 42501, and the anonymous select fails with 42501 or returns no rows

#### Scenario: catalogue checks
File: `supabase/tests/activities.test.ts`
- **GIVEN** the service role
- **WHEN** it inserts an activity with category `cooking`, and one with an empty title
- **THEN** both fail with SQLSTATE 23514
