# Design

## Data model
None new: `profiles` (scaffold) and `delete_my_account` (#3).

## Contracts
- `saveSettings({ updateProfile }, input: unknown)`: `validateProfile` (#2); invalid → `{ ok: false, errors }` without calling `updateProfile`; `updateProfile(value)` throws → `{ ok: false, error: "save_failed" }`; else `{ ok: true }`.
- `deleteAccount({ deleteMyAccount }, confirmation: string)`: anything but exactly `DELETE` → `{ ok: false, error: "confirm" }` without calling; the call throws → `{ ok: false, error: "delete_failed" }`; else `{ ok: true }`.
- `SettingsForm({ locale, profile: { email, displayName, campus, grade, language }, errors? })` renders:
  - email as read-only text with a note that it comes from the sign-in account;
  - a display-name input, a campus select with every `CAMPUSES` entry, a grade select 6–12, a language select (English, Tiếng Việt), each pre-selected from `profile`;
  - an error message under each field with an error code;
  - a separate delete section explaining that everything linked to the account is deleted and cannot be undone, with a text input for `DELETE` and a delete button.
- All copy from new `settings.*` keys (both languages); field errors use `settings.error.required`, `settings.error.too_long`, `settings.error.invalid`.

## Failure modes
Errors are returned as codes; the form shows them in the student's language.

## Alternatives
Client-side validation only: the server must validate anyway; the shared validator does both.

## ADR impact
Follows decisions 0002 and 0005.
