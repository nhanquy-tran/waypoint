# cohort-summary Specification

## Purpose
A counselor's summary of their campus: map and review counts and the most common themes and interests.

## Requirements

### Requirement: Counts and top lists for the counselor's campus
`counselor_cohort_summary` SHALL count the students of the caller's campus (optionally one grade), those with a map, unreviewed maps and maps needing discussion, and SHALL list the top five themes from each student's latest map and the top five quiz interests, by count then id.

#### Scenario: a small campus
File: `supabase/tests/cohort-summary.test.ts`
- **GIVEN** counselor Hoa on `Times City`; students Minh (grade 10, latest map themes `technology`, `stem-engineering`, `business`, interests `coding`, `maths`, review `needs_discussion`), Lan (grade 11, map themes `technology`, `arts-creative`, `business`, interests `coding`, `design`, no review) and Tuan (grade 10, no map, no quiz); student Vy on `Ocean Park` with a map
- **WHEN** Hoa calls `counselor_cohort_summary()`
- **THEN** students is 3, withMap 2, unreviewed 1, needsDiscussion 1, topThemes starts with `business` 2 then `technology` 2, and topInterests starts with `coding` 2

#### Scenario: grade filter and older maps
File: `supabase/tests/cohort-summary.test.ts`
- **GIVEN** the campus above where Minh also has an older map with theme `healthcare`
- **WHEN** Hoa calls `counselor_cohort_summary(10)`
- **THEN** students is 2, withMap 1, and `healthcare` is not in topThemes

### Requirement: Only counselors with a campus
Other roles, counselors without a campus and signed-out callers SHALL get SQLSTATE 42501.

#### Scenario: refused callers
File: `supabase/tests/cohort-summary.test.ts`
- **GIVEN** student Minh, counselor An without a campus, and an anonymous caller
- **WHEN** each calls `counselor_cohort_summary()`
- **THEN** each fails with SQLSTATE 42501
