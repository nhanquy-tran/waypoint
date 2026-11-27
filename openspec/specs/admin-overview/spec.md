# admin-overview Specification

## Purpose
The admin's overview numbers: users by role, quizzes, maps, LinkUp connections and today's AI use.

## Requirements

### Requirement: Admins get the overview numbers
`admin_overview()` SHALL return users by role (every role present), quizzes taken, maps in total, today and in the last 7 days, accepted and pending intro requests, and today's AI uses, as the design defines.

#### Scenario: a small system
File: `supabase/tests/admin-overview.test.ts`
- **GIVEN** admin An, counselor Hoa, students Minh and Lan; Minh has quiz answers, a map today and a map dated 10 days ago; Lan has a map dated 3 days ago; Minh's request to Lan is accepted; Lan's request to a third student Tuan is pending; Minh used 2 chats and 1 map today
- **WHEN** An calls `admin_overview()`
- **THEN** usersByRole is student 3, counselor 1, partner 0, admin 1; quizzes 1; maps total 3, today 1, week 2; connections 1; pendingRequests 1; aiUsesToday 3

### Requirement: Only admins
Every other caller SHALL get SQLSTATE 42501.

#### Scenario: refused callers
File: `supabase/tests/admin-overview.test.ts`
- **GIVEN** counselor Hoa, student Minh and an anonymous caller
- **WHEN** each calls `admin_overview()`
- **THEN** each fails with SQLSTATE 42501
