# partner-organisations Specification

## Purpose
Partner organisations: a profile, their own activities, and anonymous engagement counts.

## Requirements

### Requirement: Partners keep one organisation profile
A partner SHALL create and edit one organisation they own; other roles SHALL not create one; every signed-in user SHALL read organisations.

#### Scenario: create, edit and read
File: `supabase/tests/partner-organisations.test.ts`
- **GIVEN** partner Bao, student Minh and student Lan
- **WHEN** Bao creates organisation `Code Club Saigon` with website `https://codeclub.example`, updates its blurb, creates a second organisation, Minh creates one, and Lan selects organisations
- **THEN** Bao's organisation has the new blurb, the second create fails with SQLSTATE 23505, Minh's fails with 42501, and Lan sees `Code Club Saigon`

#### Scenario: invalid website
File: `supabase/tests/partner-organisations.test.ts`
- **GIVEN** partner Bao
- **WHEN** Bao creates an organisation with website `http://plain.example`
- **THEN** it fails with SQLSTATE 23514

### Requirement: Partners post and edit only their own real activities
A partner SHALL insert and update activities linked to their own organisation with `is_example` false, and SHALL not insert examples, activities of another organisation, or edit seeded examples.

#### Scenario: partner activities
File: `supabase/tests/partner-organisations.test.ts`
- **GIVEN** partners Bao and Chi with an organisation each, and the seeded examples
- **WHEN** Bao inserts an activity for his organisation, inserts one for Chi's, inserts one with `is_example` true, and updates a seeded example's title
- **THEN** the first succeeds and students can read it with Bao's organisation id, the next two fail with SQLSTATE 42501, and the update changes no row

### Requirement: Partners see anonymous engagement counts
`partner_activity_stats()` SHALL return, for the caller's activities only, how many students saved and completed each, and SHALL refuse non-partners.

#### Scenario: stats
File: `supabase/tests/partner-organisations.test.ts`
- **GIVEN** Bao's activity saved by Minh (completed) and Lan (in progress), and Chi's activity saved by Minh
- **WHEN** Bao calls `partner_activity_stats()` and student Minh calls it
- **THEN** Bao gets one row with saved 2, completed 1 and students 2, and Minh's call fails with SQLSTATE 42501

### Requirement: Students keep progress when a partner leaves
Deleting a partner's account SHALL remove the organisation and keep its activities with no organisation.

#### Scenario: partner account deleted
File: `supabase/tests/partner-organisations.test.ts`
- **GIVEN** Bao's activity completed by Minh
- **WHEN** Bao's user is deleted as the service role
- **THEN** the organisation is gone, the activity remains with `organisation_id` null, and Minh's completed row remains
