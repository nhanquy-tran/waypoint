# i18n Specification

## Purpose
One typed English and Vietnamese dictionary for every user-facing string.

## Requirements

### Requirement: Both languages have the same keys
The dictionary SHALL hold the same set of keys in English and Vietnamese, and every value SHALL be a non-empty string.

#### Scenario: every key exists in both languages
File: `packages/shared/src/i18n.test.ts`
- **GIVEN** the dictionary
- **WHEN** the English and Vietnamese key sets are compared
- **THEN** they are equal, include `nav.settings` and `landing.headline`, and no value is empty

### Requirement: Lookup by locale with an English fallback
`t(locale, key)` SHALL return the string for that locale, and the English string when the locale is not `en` or `vi`. `isLocale` SHALL accept only `en` and `vi`.

#### Scenario: Vietnamese and English lookups
File: `packages/shared/src/i18n.test.ts`
- **GIVEN** the seeded dictionary
- **WHEN** `t("vi", "nav.settings")` and `t("en", "nav.settings")` are called
- **THEN** they return `Cài đặt` and `Settings`

#### Scenario: unknown locale falls back to English
File: `packages/shared/src/i18n.test.ts`
- **GIVEN** the seeded dictionary
- **WHEN** `t("fr", "nav.discover")` is called and `isLocale` is called with `fr`, `vi` and `EN`
- **THEN** the lookup returns `Discover` and `isLocale` returns false, true and false
