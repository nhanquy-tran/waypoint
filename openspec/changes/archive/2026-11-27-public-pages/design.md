# Design

## Data model
None.

## Contracts
- `PublicPage({ locale, page: "about" | "privacy" | "terms" })` renders a title and ordered sections, each a heading and one or more paragraphs from `<page>.<section>.title` and `<page>.<section>.body` keys, and a link back to `/` (`?lang=` kept).
- Sections:
  - about: `mission`, `how`, `contact` (contact email `hello@waypoint.example` as text).
  - privacy: `collect` (account name and email, campus, grade, quiz answers, chat messages, career maps, saved activities, reflections, LinkUp profile and requests, anonymous page counts), `use`, `who` (the student; counselors of their campus; other students see name, campus, grade and LinkUp fields, email only after an accepted request), `ai` (quiz answers and chat messages are processed by Claude, an AI model from Anthropic; do not type private details), `keep` (until the account is deleted; Settings → Delete my account), `rights` (see, correct or delete data under Vietnam's Personal Data Protection Law), `contact`.
  - terms: `who`, `kind` (LinkUp only for real collaboration; no spam or harassment), `ai` (suggestions are starting points, not advice), `examples` (activities marked Example are samples), `content`, `asis` (pilot, provided as is).
- Every page shows `public.updated` with the date `28/11/2026`.
- Wording is our own; do not copy text from other products.

## Failure modes
None: static pages.

## Alternatives
Markdown files: another loader; the dictionary keeps both languages checked by the existing key test.

## ADR impact
Follows decisions 0002 and 0005.
