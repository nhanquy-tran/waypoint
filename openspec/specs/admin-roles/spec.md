# admin-roles Specification

## Purpose
Lets admins change users' roles, records every change in an audit log, and keeps everyone else out.

## Requirements

### Requirement: Admins change roles and every change is logged
`admin_set_role` SHALL let an admin set any other user's role and SHALL write one audit log entry with the actor, the target and the old and new role.

#### Scenario: promote a counselor
File: `supabase/tests/admin-roles.test.ts`
- **GIVEN** admin An and student Hoa
- **WHEN** An calls `admin_set_role(Hoa, 'counselor')` and selects the audit log
- **THEN** Hoa's role is `counselor` and the log has one `set_role` entry by An for Hoa with detail from `student` to `counselor`

### Requirement: Nobody else changes roles or reads the log
Non-admins SHALL get SQLSTATE 42501 from `admin_set_role` and SHALL see no audit entries; no one SHALL write the log directly.

#### Scenario: counselor and student
File: `supabase/tests/admin-roles.test.ts`
- **GIVEN** counselor Hoa, student Minh and one audit entry
- **WHEN** Hoa calls `admin_set_role(Minh, 'admin')`, Minh selects the audit log, and Minh inserts an audit row
- **THEN** the call fails with 42501, Minh sees no rows, the insert fails with 42501, and Minh is still a student

### Requirement: Bad targets and self-demotion are refused
The function SHALL fail with 22023 for an unknown user and when an admin tries to give themselves a role other than admin, writing nothing.

#### Scenario: refusals
File: `supabase/tests/admin-roles.test.ts`
- **GIVEN** admin An
- **WHEN** An sets the role of a random uuid and sets her own role to `student`
- **THEN** both fail with SQLSTATE 22023, An is still an admin, and the audit log is empty

### Requirement: Log entries outlive accounts
Deleting the actor's or target's account SHALL keep the entry with that id set to null.

#### Scenario: target deleted
File: `supabase/tests/admin-roles.test.ts`
- **GIVEN** An changed Hoa's role
- **WHEN** Hoa's user is deleted as the service role
- **THEN** the entry remains with `target_id` null
