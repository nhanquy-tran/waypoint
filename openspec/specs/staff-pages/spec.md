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
