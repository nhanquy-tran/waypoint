# Notes — inspiration (#138)

## Summary

Implemented the inspiration gallery:

- `packages/shared/src/inspiration.ts`: 16 `PEOPLE` entries (two per rule-based theme) with
  `{ id, name, role: L, theme, region, story: L, link }`, and `peopleForThemes(themeIds)`
  which returns matching people in `themeIds` order (catalogue order within a theme) and
  everyone when the list is empty.
- `packages/shared/src/index.ts`: re-exported `./inspiration`.
- `packages/shared/src/i18n.ts`: added `inspo.title`, `inspo.intro`, `inspo.externalNote`,
  `inspo.empty`, `inspo.region.vietnam`, `inspo.region.international` in both languages.
- `apps/web/src/components/inspiration-gallery.tsx`: renders the title, intro, a card per
  person (name as a safe external link, role, region label, story), the empty state, and the
  external-links note.

## Verification

- `packages/shared/src/inspiration.test.ts` — "catalogue shape": 16 entries, exactly two per
  theme, unique ids, region minimums (5 Vietnam, 11 international), all links `https://`,
  no empty text, English stories ≤ 200 characters. "ordering and empty list": the
  `technology` + `healthcare` call returns technology people then healthcare people, and
  `[]` returns all 16 in catalogue order.
- `apps/web/src/components/inspiration-gallery.test.tsx` — "Vietnamese gallery": two cards
  for `arts-creative` with `target="_blank"` + `rel="noopener noreferrer"` and the Vietnamese
  `inspo.externalNote` text.
- `npm run check` and `npm run build` pass.

## Docs to update

Before the gallery is shown to students, a person must check every entry (name, role, link).
The stories describe only public work, in our own words, and make no claims about private
life, but names/roles/links for real people still need a human review.
