# account-deletion Specification

## Purpose
Lets a signed-in user permanently delete their own account and everything linked to it.

## Requirements

### Requirement: Typing DELETE removes the caller's account
`delete_my_account('DELETE')` SHALL delete the calling user from `auth.users`, which SHALL remove their profile, and SHALL leave every other user untouched.

#### Scenario: a student deletes their account
File: `supabase/tests/account-deletion.test.ts`
- **GIVEN** students Minh and Lan
- **WHEN** Minh calls `delete_my_account('DELETE')`
- **THEN** the call succeeds, Minh has no row in `auth.users` or `public.profiles`, and Lan's user and profile remain

### Requirement: Anything but DELETE, or no sign-in, deletes nothing
The function SHALL fail with SQLSTATE 22023 for any confirmation other than exactly `DELETE`, SHALL fail with 42501 for a signed-out caller, and in both cases SHALL delete nothing.

#### Scenario: wrong confirmation word
File: `supabase/tests/account-deletion.test.ts`
- **GIVEN** student Minh
- **WHEN** Minh calls `delete_my_account('delete')` and `delete_my_account('')`
- **THEN** both fail with SQLSTATE 22023 and Minh's profile still exists

#### Scenario: anonymous caller
File: `supabase/tests/account-deletion.test.ts`
- **GIVEN** student Minh
- **WHEN** an anonymous caller calls `delete_my_account('DELETE')`
- **THEN** it fails with SQLSTATE 42501 and Minh's profile still exists
