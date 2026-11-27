# student-forms Specification

## Purpose
Turns the results of student form actions into safe redirects and reads them back on the page.

## Requirements

### Requirement: Results become safe redirect URLs
`resultRedirect` SHALL return the action's own redirect when it succeeds with one, the page with `?ok=1` otherwise on success, and the page with the error code and sorted field errors on failure; a page not starting with `/` SHALL become `/dashboard`.

#### Scenario: success and failure
File: `apps/web/src/lib/actions/redirects.test.ts`
- **GIVEN** the results ok with redirect `/career-map`, ok without redirect, and failed `invalid` with field errors `grade: invalid` and `campus: required`
- **WHEN** `resultRedirect("/settings", result)` is called for each, and `resultRedirect("https://evil.example", { ok: true })`
- **THEN** the URLs are `/career-map`, `/settings?ok=1`, `/settings?error=invalid&field_campus=required&field_grade=invalid`, and `/dashboard?ok=1`

### Requirement: Pages read only safe codes back
`readFlash` SHALL read `ok`, `error` and `field_*` values, take the first of repeated values, and ignore codes that are not short lowercase words.

#### Scenario: reading the flash
File: `apps/web/src/lib/actions/redirects.test.ts`
- **GIVEN** search params `error=map_failed`, `field_grade=["invalid","x"]`, `field_name=<script>`, and `ok=1`
- **WHEN** `readFlash` is called
- **THEN** it returns ok true, error `map_failed`, and field errors `{ grade: "invalid" }`

#### Scenario: nothing to show
File: `apps/web/src/lib/actions/redirects.test.ts`
- **GIVEN** empty search params
- **WHEN** `readFlash` is called
- **THEN** it returns ok false, error null and no field errors
