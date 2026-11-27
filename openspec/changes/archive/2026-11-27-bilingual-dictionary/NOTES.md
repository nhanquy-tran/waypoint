# NOTES

## What changed

- `packages/shared/src/i18n.ts`: typed en/vi dictionary. `LOCALES`/`Locale`/`MessageKey`, `messages`, `t(locale, key)` and `isLocale(locale)`.
  - English is the source of the key type (`MessageKey = keyof typeof en`); `vi` is `Record<MessageKey, string>` so a missing Vietnamese key fails typecheck.
  - Flat dotted keys with the seed values from `design.md`.
  - `t` falls back to English for an unknown locale; `isLocale` accepts only `en`/`vi`, case-sensitively.
  - `en` and `vi` are declared as separate consts before `messages` to avoid a circular type reference (`messages` initialiser depending on `MessageKey` depending on `messages.en`).
- `packages/shared/src/index.ts`: re-exported the i18n module (`export * from "./i18n"`).

## How each scenario is verified

- **every key exists in both languages** — `packages/shared/src/i18n.test.ts` compares the en/vi key sets and asserts no value is empty.
- **Vietnamese and English lookups** — asserts `t("vi", "nav.settings") === "Cài đặt"` and `t("en", "nav.settings") === "Settings"`.
- **unknown locale falls back to English** — asserts `t("fr", "nav.discover") === "Discover"` and `isLocale` returns false/true/false for `fr`/`vi`/`EN`.

`npm run check` and `npm run build` both pass.

## Test concerns

None.

## Docs to update

- `docs/BUILD-LOG.md`: results row for issue #1 (filled by the workflow after merge).
