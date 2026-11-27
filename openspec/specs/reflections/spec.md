# reflections Specification

## Purpose
Private notes a student writes about what they learned, optionally linked to one of their saved activities.

## Requirements

### Requirement: Students write and list their own reflections
A student SHALL add a reflection of 1–2000 characters after trimming and SHALL list their own reflections newest first.

#### Scenario: write two, newest first
File: `supabase/tests/reflections.test.ts`
- **GIVEN** student Minh
- **WHEN** Minh writes `First note` and then `Second note`, and lists his reflections ordered by `created_at desc, id desc`
- **THEN** the list is `Second note`, `First note`

#### Scenario: empty and too long
File: `supabase/tests/reflections.test.ts`
- **GIVEN** student Minh
- **WHEN** Minh writes a body of three spaces and a body of 2001 characters
- **THEN** both fail with SQLSTATE 23514

### Requirement: A link points only at the student's own saved activity
A reflection SHALL link only to an activity the same student saved, and removing that saved activity SHALL keep the reflection with no link.

#### Scenario: linking
File: `supabase/tests/reflections.test.ts`
- **GIVEN** an activity saved by Minh and another activity Minh has not saved
- **WHEN** Minh writes one reflection linked to the saved activity and one linked to the other
- **THEN** the first succeeds and the second fails with SQLSTATE 23503

#### Scenario: unsaving keeps the reflection
File: `supabase/tests/reflections.test.ts`
- **GIVEN** Minh's reflection linked to his saved activity
- **WHEN** Minh deletes that saved activity
- **THEN** the reflection remains with `activity_id` null

### Requirement: Reflections are private
Other students and anonymous callers SHALL not read or add reflections for someone else.

#### Scenario: another student and an anonymous caller
File: `supabase/tests/reflections.test.ts`
- **GIVEN** Minh has a reflection
- **WHEN** Lan selects all reflections, Lan inserts one with Minh's user id, and an anonymous caller selects all reflections
- **THEN** Lan sees none, the insert fails with SQLSTATE 42501, and the anonymous select fails with 42501 or returns no rows
