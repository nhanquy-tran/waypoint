# career-maps Specification

## Purpose
Keeps every career map a student gets, marked as AI or rule-based, and returns the latest one.

## Requirements

### Requirement: Students add maps and read their latest
A student SHALL insert maps for themselves with source `ai` or `rules`, and `latest_career_map()` SHALL return only their newest map.

#### Scenario: two maps, latest wins
File: `supabase/tests/career-maps.test.ts`
- **GIVEN** student Minh
- **WHEN** Minh inserts a `rules` map and then an `ai` map, and calls `latest_career_map()`
- **THEN** one row is returned and its source is `ai`

#### Scenario: no map yet
File: `supabase/tests/career-maps.test.ts`
- **GIVEN** student Lan with no map
- **WHEN** Lan calls `latest_career_map()`
- **THEN** no row is returned

### Requirement: Maps are checked and kept as history
The database SHALL reject a source other than `ai` or `rules` and a map without a `themes` array with SQLSTATE 23514, and students SHALL not update or delete maps.

#### Scenario: invalid rows and edits
File: `supabase/tests/career-maps.test.ts`
- **GIVEN** Minh has one map
- **WHEN** Minh inserts a map with source `manual`, inserts a map `{"summary": "x"}`, updates his map and deletes his map
- **THEN** both inserts fail with SQLSTATE 23514, the update and delete fail with 42501, and the map is unchanged

### Requirement: Maps are private
Students SHALL see only their own maps and SHALL not insert for another user; anonymous callers SHALL see none.

#### Scenario: another student and an anonymous caller
File: `supabase/tests/career-maps.test.ts`
- **GIVEN** Minh has a map
- **WHEN** Lan selects all career maps, Lan inserts a map with Minh's user id, and an anonymous caller selects all career maps
- **THEN** Lan sees none, Lan's insert fails with SQLSTATE 42501, and the anonymous select fails with 42501 or returns no rows
