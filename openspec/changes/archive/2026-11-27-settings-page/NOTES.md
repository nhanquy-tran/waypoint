# NOTES — settings-page (#60)

## Summary

Implemented the settings-page change: the profile save/delete actions and the settings form.

- `apps/web/src/lib/settings/actions.ts` now implements `saveSettings` (validate first via `validateProfile`, return field errors without saving when invalid, `save_failed` when `updateProfile` throws, otherwise save the normalised profile) and `deleteAccount` (only `DELETE` calls `deleteMyAccount`, `confirm` otherwise, `delete_failed` when the call throws).
- `apps/web/src/components/settings-form.tsx` renders the email as read-only text, the four fields pre-filled, every campus and grades 6–12, per-field error messages, and a separate delete section.
- `packages/shared/src/i18n.ts` gained the `settings.*` keys used by the form, in English and Vietnamese.

## Scenarios verified

- `saveSettings` valid/invalid/failing: `apps/web/src/lib/settings/actions.test.ts` — trims `" Minh "` to `Minh`, reports `{ grade: "invalid" }` without saving, and reports `save_failed` on throw.
- `deleteAccount` confirmations: same file — `delete` → `confirm` (no call), `DELETE` → ok, `DELETE` with throw → `delete_failed`.
- Vietnamese form with an error: `apps/web/src/components/settings-form.test.tsx` — email shown as text (not editable), every campus, the Vietnamese `settings.error.required` and `settings.deleteAccount`, with `Times City` and grade `10` pre-selected.
- Dictionary keys: same file — every `settings.*` key has a non-empty English and Vietnamese value.

## Test concerns

None.

## Docs to update

None.
