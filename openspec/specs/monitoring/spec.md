# monitoring Specification

## Purpose
Admin monitoring: AI use per day and a deduplicated server error log without personal data.

## Requirements

### Requirement: Errors are logged once per message without personal data
`log_error` SHALL store each distinct source and cleaned message once, counting repeats, SHALL remove emails and long digit runs, SHALL refuse unknown sources, and SHALL be callable only by the service role.

#### Scenario: repeats and redaction
File: `supabase/tests/monitoring.test.ts`
- **GIVEN** the service role
- **WHEN** it logs `ai` / `timeout for minh@school.edu.vn` twice and `server` / `call 0901234567 failed` once
- **THEN** there are two rows, the first has message `timeout for [removed]` and count 2, and the second has message `call [removed] failed`

#### Scenario: refused callers and sources
File: `supabase/tests/monitoring.test.ts`
- **GIVEN** student Minh and the service role
- **WHEN** Minh calls `log_error('server', 'x')` and the service role calls `log_error('browser', 'x')`
- **THEN** they fail with SQLSTATE 42501 and 22023

### Requirement: Admins read AI use per day and the errors
`ai_usage_daily()` SHALL return 14 days newest first with chats, maps and distinct students per day, and only admins SHALL read it and the error log.

#### Scenario: two days of use
File: `supabase/tests/monitoring.test.ts`
- **GIVEN** admin An; Minh used 3 chats and 1 map today and Lan 2 chats today; Minh used 1 map yesterday
- **WHEN** An calls `ai_usage_daily()` and student Minh calls it and selects the error log
- **THEN** An gets 14 rows, today with chats 5, maps 1, students 2 and yesterday with maps 1, students 1; Minh's call fails with 42501 and his select returns no rows

### Requirement: The view shows usage and errors
`MonitoringView` SHALL list the days with totals and the errors newest first, or the no-errors text.

#### Scenario: Vietnamese view
File: `apps/web/src/components/monitoring-view.test.tsx`
- **GIVEN** locale `vi`, two days of usage with 5 and 0 chats, and no errors
- **WHEN** the view is rendered
- **THEN** the text contains the total `5` and `t("vi", "monitoring.noErrors")`
