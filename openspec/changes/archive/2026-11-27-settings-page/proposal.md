Depends on: #1, #2, #3
Touches: settings, packages/shared/src/i18n.ts

# Settings page

Implements #60.

## Why
Students complete their profile (name, campus, grade, language) and can delete their account by typing DELETE (decision 0002).

## What changes
- `apps/web/src/lib/settings/actions.ts`: `saveSettings(deps, input)` and `deleteAccount(deps, confirmation)`.
- `apps/web/src/components/settings-form.tsx`: `SettingsForm({ locale, profile, errors? })`.
- New `settings.*` dictionary keys in both languages.

## Out of scope
- The page route and server-action wiring, sign-out after deletion.
