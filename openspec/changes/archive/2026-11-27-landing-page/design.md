# Design

## Data model
None.

## Contracts
- Sections, all text from `t(locale, key)`:
  - Hero: `landing.headline` (seeded), `landing.subhead`, a link to `/login` with `landing.getStarted` (seeded).
  - Features (four, each title + text): `landing.feature1..4.title` / `.text`: get to know yourself; directions worth trying; try it, not just read about it; find your people.
  - How it works (four ordered steps, title + text): `landing.step1..4.title` / `.text`: sign in; take the quiz; see your career map; try and connect.
  - Footer links: `/about` (`footer.about`), `/privacy` (`footer.privacy`), `/terms` (`footer.terms`), and a language switch link to `?lang=vi` or `?lang=en` (`footer.language`).
- Copy is our own wording; do not copy text from other products.
- `<html lang>` stays as the layout sets it; the component sets `lang` on its root element.

## Failure modes
None: static page.

## Alternatives
A locale route segment (`/vi/...`): more routing for one public page; the query string is enough until auth pages exist.

## ADR impact
Follows decision 0005.
