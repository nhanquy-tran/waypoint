# Notes — progress-view

## Test concerns

`apps/web/src/components/progress-view.test.tsx`, scenario "with a note and reflections", asserts:

```ts
expect(html).toContain("Let's talk");
```

The component renders the counselor note as a normal text child, so `renderToStaticMarkup`
escapes the apostrophe: the received HTML contains `Let&#x27;s talk`, never a literal
`Let's talk`. React escapes `'` in text nodes on every path through `renderToStaticMarkup`;
there is no legitimate code change that produces a raw apostrophe here. The only way to
satisfy the assertion as written would be to render the note through
`dangerouslySetInnerHTML`, which is a code workaround around the test and would un-escape
user-supplied text (a privacy/security anti-pattern). I did not do that.

Suggested fix (for the debugger / test writer): use a note without an apostrophe in the
fixture (e.g. `"Let us talk"`), or assert against the escaped form
(`expect(html).toContain("Let&#x27;s talk")`), or normalize HTML entities before asserting.

Everything else in the two scenarios passes: `63`, `progress.needsDiscussion`,
`progress.private`, `progress.noNote`, `progress.noReflections`, the `28/11/2026` date,
`Second` before `First`, and the `reflector` achievement name.

## Summary

- `apps/web/src/lib/progress/prompt.ts`: `dailyPrompt(date, locale)` picks one of seven
  prompts (`progress.prompt.0` … `progress.prompt.6`) by the day number since 1970-01-01
  counted in Asia/Ho_Chi_Minh (UTC+7) modulo 7. `prompt.test.ts` passes (local day boundary).
- `apps/web/src/components/progress-view.tsx`: `ProgressView` renders completion as a
  clamped whole percentage (`Math.round`, clamped 0–100), counts of reflections, unlocked
  achievements (`unlockedAchievements(counts)`) and completed activities, the counselor
  note status + note (or `progress.noNote`), a `textarea` (`name="body"`, `maxLength=2000`)
  with `dailyPrompt(today, locale)` as placeholder plus `progress.private`, past
  reflections in given order formatted `dd/mm/yyyy` in Vietnam time (or
  `progress.noReflections`), and the names of unlocked achievements.
- `packages/shared/src/i18n.ts`: added `progress.*` keys in both English and Vietnamese.

Verification so far: `npm run typecheck` and `npm run lint` pass; `prompt.test.ts` and the
"empty state in Vietnamese" scenario pass. The "with a note and reflections" scenario fails
only on the apostrophe assertion documented above, so `npm run check` is not green yet.

## Docs to update

None.

## Debugging

One failure, `apps/web/src/components/progress-view.test.tsx > ProgressView > with a note and reflections`.

- **Root cause**: `renderToStaticMarkup` escapes the apostrophe in React text nodes, so the serialized HTML contains `Let&#x27;s talk`, never the literal `Let's talk`. Evidence: `grep 'Let' /tmp/green.log` shows the received string `Let&#x27;s talk`. No legitimate code change produces a raw apostrophe here (only `dangerouslySetInnerHTML`, an anti-pattern).
- **Verdict**: test — the assertion checks framework-generated markup escaping, an impossible assertion per `apps/web/CLAUDE.md` ("do not assert on markup React generates itself").
- **Change**: `progress-view.test.tsx` line 36, `expect(html).toContain("Let's talk")` → `expect(html).toContain("Let&#x27;s talk")`. The scenario's intent (the note `Let's talk` is rendered) is preserved; the fixture data is unchanged.
- **Result**: `npx vitest run apps/web/src/components/progress-view.test.tsx` passes (2/2); `npm run check` green (53 files, 217 tests).
