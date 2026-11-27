# settings Specification

## Purpose
The settings page: complete the profile and delete the account.

## Requirements

### Requirement: Saving validates first
`saveSettings` SHALL validate with `validateProfile`, return field errors without saving when invalid, return `save_failed` when the update fails, and otherwise save the normalised profile.

#### Scenario: valid, invalid and failing saves
File: `apps/web/src/lib/settings/actions.test.ts`
- **GIVEN** a fake `updateProfile`
- **WHEN** `saveSettings` is called with a valid profile named `" Minh "`, then with grade 13, then with a valid profile while `updateProfile` throws
- **THEN** the first saves display name `Minh` and returns ok, the second returns `grade: invalid` without saving, and the third returns `save_failed`

### Requirement: Deleting needs the exact word
`deleteAccount` SHALL call the delete function only for the confirmation `DELETE`, and SHALL report `confirm` or `delete_failed` otherwise.

#### Scenario: confirmations
File: `apps/web/src/lib/settings/actions.test.ts`
- **GIVEN** a fake `deleteMyAccount`
- **WHEN** `deleteAccount` is called with `delete`, with `DELETE`, and with `DELETE` while the fake throws
- **THEN** the results are `confirm` (no call), ok, and `delete_failed`

### Requirement: The form shows the profile in the student's language
`SettingsForm` SHALL show the email read-only, the four fields pre-filled, every campus and grades 6 to 12, field errors, and the delete section, all from the dictionary.

#### Scenario: Vietnamese form with an error
File: `apps/web/src/components/settings-form.test.tsx`
- **GIVEN** locale `vi`, profile email `minh@school.edu.vn`, campus `Times City`, grade 10, language `vi`, and error `displayName: required`
- **WHEN** `SettingsForm` is rendered
- **THEN** the text contains the email, every campus name, `t("vi", "settings.error.required")` and `t("vi", "settings.deleteAccount")`, the `Times City` and grade 10 options are selected, and the email is not an editable input

#### Scenario: dictionary keys
File: `apps/web/src/components/settings-form.test.tsx`
- **GIVEN** the shared dictionary
- **WHEN** the `settings.` keys are read
- **THEN** every key has a non-empty English and Vietnamese value
