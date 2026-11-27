## Summary

Implemented the LinkUp view (#103).

- `apps/web/src/lib/linkup/suggestions.ts` — `rankSuggestions(me, peers, kind)` ranks peers by `matchScores` (#40) for the chosen kind, drops zero scores, breaks ties by display name then user id, and keeps at most 20.
- `apps/web/src/components/linkup-view.tsx` — `LinkUpView` renders the five `?tab=` links (current marked `aria-current="page"`), ranked suggestions with a request-intro form, received/sent request lists, and the profile form with the privacy line.
- `packages/shared/src/i18n.ts` — added `linkup.*` keys in both English and Vietnamese.

Emails render only for `accepted` requests; the pending request's `email` is ignored. Pending received requests show accept and decline buttons.

## Scenario verification

- **two lists from the same peers** — `suggestions.test.ts` passes: similar keeps only An; complementary starts with Binh and drops An (score 0).
- **received requests** — `linkup-view.test.tsx` passes: accepted email shown, pending email hidden, accept/decline buttons present.
- **suggestions in Vietnamese** — passes: `complementary` tab has `aria-current="page"`, Binh and the `linkup.match` label render, and the form has `topic` and `message` inputs.
- **profile tab and empty lists** — passes: profile shows a checkbox and `linkup.privacy`; sent with no requests shows `linkup.noRequests`.

## Checks

`npm run check` and `npm run build` both pass (234 tests, typecheck, lint, build).

## Test concerns

None.

## Docs to update

None.
