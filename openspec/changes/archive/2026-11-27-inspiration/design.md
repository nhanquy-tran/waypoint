# Design

## Data model
None. Typed content in TypeScript.

## Contracts
- `PEOPLE`: 16 entries, two per rule-based theme id (#8), at least one from Vietnam and at least five international overall: `{ id; name; role: L; theme: ThemeId; region: "vietnam" | "international"; story: L (one sentence, at most 200 characters in English); link: string (https) }` with `L = { en; vi }`. Only well-known public figures with public work; the story describes their public work in our own words.
- `peopleForThemes(themeIds: string[])`: people whose theme is in the list, in the order of `themeIds` then catalogue order; an empty list returns everyone.
- `InspirationGallery({ locale, themeIds })`: the title `inspo.title`, the intro `inspo.intro`, a card per person (name, role, region label, story, link with `target="_blank"` and `rel="noopener noreferrer"`), and the note `inspo.externalNote`; when no person matches, `inspo.empty`.

## Failure modes
Facts about real people can be wrong. The builder writes in `NOTES.md` under `## Docs to update` that every entry must be checked by a person (name, role, link) before the gallery is shown to students; stories stay factual and neutral (what the person does), with no claims about private life.

## Alternatives
A database table: no editing UI is needed yet.

## ADR impact
Follows decision 0005.
