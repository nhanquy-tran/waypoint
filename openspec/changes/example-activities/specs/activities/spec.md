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
