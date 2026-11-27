# staff-pages Specification

## Purpose
Server actions behind the counselor, partner and admin pages.

## Requirements

### Requirement: Counselor reviews are validated and recorded with the counselor
`reviewAction` SHALL upsert a review with the counselor's id for a valid status and a note of at most 1000 characters, and SHALL refuse anything else without a call.

#### Scenario: valid and invalid reviews
File: `apps/web/src/lib/actions/staff.test.ts`
- **GIVEN** a recording fake client and counselor id `c1`
- **WHEN** a review with status `needs_discussion` and note ` Talk soon ` is posted, then one with status `done`
- **THEN** the fake recorded an upsert into `map_reviews` on `student_id` with counselor `c1` and note `Talk soon`, and the second result is `invalid` with no call

### Requirement: Partner forms are validated
`organisationAction` and `partnerActivityAction` SHALL refuse invalid fields without a call, insert new rows, update existing ones by id, and mark partner activities as not examples.

#### Scenario: organisation and activity
File: `apps/web/src/lib/actions/staff.test.ts`
- **GIVEN** a recording fake client
- **WHEN** an organisation with website `http://x.example` is posted, then a valid new activity with skills `a, b` and organisation `o1`
- **THEN** the first returns `invalid` with field error `website` and no call, and the second inserted into `activities` with `is_example` false, `organisation_id` `o1` and skills `a`, `b`

### Requirement: Role changes go through the database function
`roleChangeAction` SHALL call `admin_set_role` for a known role, report `forbidden` when the database refuses, and `invalid` for an unknown role.

#### Scenario: role changes
File: `apps/web/src/lib/actions/staff.test.ts`
- **GIVEN** a fake client whose `admin_set_role` succeeds, and one returning code `42501`
- **WHEN** role `counselor` is posted to each, and role `owner` to the first
- **THEN** the results are ok, `forbidden`, and `invalid` (no call)

### Requirement: The counselor student list is aggregated in the database
`counselor_students(p_grade)` SHALL return one row per student of the caller's campus (optionally one grade) with the latest map's theme ids, whether a map exists, the review status and saved and completed counts, at most 500 rows by name, and SHALL refuse anyone but a counselor with a campus (SQLSTATE 42501).

#### Scenario: one row per student of the campus with latest themes and counts
File: `supabase/tests/counselor-students.test.ts`
- **GIVEN** counselor Hoa on `Times City`, students Minh (grade 10, an older map and a newer map with themes `technology`, `business`, one completed activity, review `needs_discussion`) and Lan (grade 11, nothing) on the same campus, and Vy on `Ocean Park`
- **WHEN** Hoa calls `counselor_students()` and `counselor_students(10)`
- **THEN** the first returns Lan with no map and zero counts, then Minh with themes `technology`, `business`, the review and counts 1 and 1; the second returns only Minh

#### Scenario: refuses students, counselors without a campus and anonymous callers
File: `supabase/tests/counselor-students.test.ts`
- **GIVEN** student Minh, counselor An without a campus, and an anonymous caller
- **WHEN** each calls `counselor_students()`
- **THEN** each fails with SQLSTATE 42501
