# map-reviews Specification

## Purpose
Lets a counselor mark a student's career map reviewed or needing discussion, with a note the student can read.

## Requirements

### Requirement: Counselors review students of their campus
A counselor SHALL create and update one review per student of their campus with status `reviewed` or `needs_discussion` and a note of at most 1000 characters, recorded with their own id.

#### Scenario: review then update
File: `supabase/tests/map-reviews.test.ts`
- **GIVEN** counselor Hoa and student Minh on campus `Times City`
- **WHEN** Hoa inserts a `needs_discussion` review with note `Let's talk about the radar`, then updates it to `reviewed`
- **THEN** Minh has one review with status `reviewed`, the note, and counselor Hoa

#### Scenario: other campus, non-counselor and bad values
File: `supabase/tests/map-reviews.test.ts`
- **GIVEN** counselor Hoa on `Times City`, student Lan on `Ocean Park`, and student Minh on `Times City`
- **WHEN** Hoa reviews Lan, Minh reviews himself, and Hoa reviews Minh with status `done` and with a 1001-character note
- **THEN** the first two fail with SQLSTATE 42501 and the last two with 23514

### Requirement: Students read their own review only
A student SHALL read the review about themselves and no other student's, and SHALL not change it.

#### Scenario: student reads the note
File: `supabase/tests/map-reviews.test.ts`
- **GIVEN** Hoa has reviewed Minh and another student on the same campus
- **WHEN** Minh selects reviews and updates his review's status
- **THEN** he sees only his own review and the update changes no row or fails with 42501

### Requirement: Notes survive the counselor's account
Deleting the counselor's account SHALL keep the review with no counselor.

#### Scenario: counselor leaves
File: `supabase/tests/map-reviews.test.ts`
- **GIVEN** Hoa has reviewed Minh
- **WHEN** Hoa's user is deleted as the service role
- **THEN** Minh's review remains with `counselor_id` null
