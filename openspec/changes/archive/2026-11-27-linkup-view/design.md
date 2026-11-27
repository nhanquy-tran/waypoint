# Design

## Data model
None.

## Contracts
- `Peer = { userId; displayName; campus; grade; lookingFor; project; interests: string[]; strengths: string[]; themes: string[]; shape: Record<Axis, number> }`; `me` has `themes`, `interests`, `shape`.
- `rankSuggestions(me, peers, kind: "similar" | "complementary")`: `matchScores` (#40) per peer, sorted by that kind's score descending, ties by display name then user id; peers with a score of 0 are dropped; at most 20.
- `LinkUpView({ locale, tab, me, peers, requests, profile })`:
  - `tab`: `"similar" | "complementary" | "received" | "sent" | "profile"`, shown as five tab links (`?tab=`), the current one with `aria-current="page"`;
  - suggestion tabs: each ranked peer with name, campus, grade, looking for, interests, strengths, `linkup.match` with the score, and a "Request intro" form (`topic` max 80, `message` max 300, hidden `recipient`); empty → `linkup.noMatches`;
  - received and sent: each request `{ id; otherName; topic; message; status; email? }` with its status label; pending received requests have accept and decline buttons; `email` is shown only when `status` is `accepted` (an email on any other request is ignored); empty → `linkup.noRequests`;
  - profile: inputs for looking for, project, interests and strengths (comma separated), the visible checkbox, and the line `linkup.privacy` (peers see name, campus, grade and what you are looking for; email only after you accept).

## Failure modes
None: pure render and ranking.

## Alternatives
Ranking in SQL: the score needs shapes from the shared radar code; ranking a few hundred peers in memory is fast.

## ADR impact
Follows decisions 0002 and 0005.
