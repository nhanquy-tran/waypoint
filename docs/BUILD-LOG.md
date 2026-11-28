# Build log

Waypoint is built by the factory copied from Family Chores on 27 Nov 2026, with its improvements (D19 off-peak pricing, D20 DeepSeek balance gate, delete and limit spec rules). Build agents: DeepSeek v4 pro. Review: Claude Sonnet. Specs and gate: Claude on the desktop. Budget: builds stop when the DeepSeek balance falls below $5 (FACTORY_MIN_BALANCE_USD), i.e. $15 spent of the $20 top-up.

## Final report (28 Nov 2026, 08:00 GMT+7)

Unattended run from 22:39 to 08:00 GMT+7 (about 9 hours of builds).

| | |
|---|---|
| Issues built and merged | **55** (plus #160 building and #161 queued at the time of writing) |
| Gates green with no gate fix | 44 |
| Debugger needed | 9 (#29, #57, #58, #59, #79, #81, #120, #121, #155) |
| Gate fixes by Claude | 11 (below) |
| Tests on main | 306 passing; `npm run check` and `npm run build` green |
| DeepSeek, real (console) | **$10.42** for Waypoint ($11.32 total minus Family Chores $0.90); balance $8.67, budget gate at $5 never tripped |
| DeepSeek, factory metric | $10.25 (off-peak pricing, D19); about $0.19 per item |
| Claude Sonnet reviews | 69 reviews, $6.41 (Claude Console) |
| Specs and gate | Claude Code on the desktop (subscription, no API cost) |

### Gate fixes (what the AI review or CI caught)
- #6: scratch test left by the developer (developer rule added).
- #10: coverage drop from my own tooling commit (fixed on main).
- #29: seed broke a test assuming an empty catalogue: MODIFIED spec, test arbitrated, archived by hand (spec rule added).
- #36: **security**: a counselor could change their own campus to read another campus: trigger guards staff campus (spec rule added).
- #120: connections counted all requests; saved activities not filtered by user (one false finding rejected with proof).
- #121: too large for one build: narrowed; form wiring moved to #146.
- #122: admins had no read path; counselor page aggregated past the 1000-row limit: `counselor_students()` added; rest moved to #149.
- #146: activities could not change status or be removed.
- #155: disabled submit cannot work without client code (MODIFIED spec, arbitrated); options had no value and would have submitted `on`.
- #158: radar colours undefined (fallbacks added).
- #159: skill links had no targets (anchors added, test).
Most gate fixes trace to gaps in the desktop-written specs, not to DeepSeek code.

### Not done or not verified
- Nothing is deployed: no Supabase project, Google OAuth client or Vercel app yet, so the app has only been tested with PGlite and fakes, never end to end.
- Minimal styling; no e2e tests.
- Inspiration gallery entries (#138) must be fact-checked by a person before students see them.
- Quiz UX polish from the #155 review (choices dropped on Back, no message when Next is held).

## Results (first 16 items)

| Issue | Size | Gates first pass | Debugger | Review (H/M/L) | Gate fixes | DeepSeek $ (metric, off-peak) | Notes |
|---|---|---|---|---|---|---|---|
| #1 bilingual dictionary | S | yes | no | 0/0/- | 0 | $0.101 |  |
| #2 profile validation | S | yes | no | 0/0/- | 0 | $0.124 |  |
| #3 delete account | M (migration) | yes | no | 0/0/- | 0 | $0.078 |  |
| #4 AI daily limits | M (migration) | yes | no | 0/0/- | 0 | $0.116 |  |
| #30 landing page | M (UI) | yes | no | 0/0/- | 0 | $0.101 |  |
| #5 quiz definition | M | yes | no | 0/0/- | 0 | $0.117 |  |
| #6 quiz responses | M (migration) | yes | no | 0/1/- | 1 | $0.210 | Gate fix: removed a scratch test the developer left (review medium); developer rule added |
| #7 skills radar | M | yes | no | 0/0/- | 0 | $0.083 |  |
| #10 career maps storage | M (migration) | yes | no | 0/0/- | 0 | $0.101 | CI failed on coverage caused by my tooling commit; fixed on main, PR rerun |
| #27 achievements | S | yes | no | 0/0/- | 0 | $0.074 |  |
| #28 getting started | S | yes | no | 0/0/- | 0 | $0.071 |  |
| #11 activities | M (migration) | yes | no | 0/0/- | 0 | $0.110 |  |
| #9 career map validation | S | yes | no | 0/0/- | 0 | $0.098 |  |
| #12 reflections | M (migration) | yes | no | 0/0/- | 0 | $0.091 |  |
| #26 quiz chat prompt | M | yes | no | 0/0/- | 0 | $0.101 |  |
| #38 LinkUp profiles | M (migration) | yes | no | 0/0/- | 0 | $0.140 |  |

## Spend

- 28 Nov 00:15 (GMT+7): 16 items merged. Metrics $1.72 for them; DeepSeek console total $2.74 including Family Chores $0.90, so Waypoint ≈ $1.84 real (with builds in flight). Balance $17.25; the budget gate stops builds below $5. About $0.11 per item.
- Claude Sonnet reviews ≈ $0.07–0.10 each.

## Log

- 2026-11-27: scaffold pushed (factory, profiles migration with roles, harness, decisions 0001–0005).
- 2026-11-27: lanes for shared code, database and web run builds one at a time per lane; merge when CI, secrets scan and the AI review pass (D14).
- Lessons: CI dispatched by the build is not in the PR check list (gate reads the run for the head commit); two PRs merging in the same minute need a retry; my own `git add -A` swept a draft spec into a tooling commit (#29), so tooling commits stage files explicitly.
- 2026-11-28: factory changes from the run review (`family-guardian/docs/reports/pathfinder-factory-run-2026-11-28.html`), no per-build smoke test (UI tests run as a separate pass after an overnight build):
  - Wiring check in `npm run check` (`.github/scripts/wiring-check.mjs`): root layout imports a stylesheet, every form submits, every page is linked. New-app skeleton list in `docs/factory/new-app-skeleton.md`.
  - Spec gate: CI job `spec-gate` runs the spec eval on `spec/*` PRs. New checks: size (more than 12 camelCase or PascalCase names, 2 pages or 12 scenarios fails; replayed on this run it flags exactly #120 and #121), `## Wiring` for UI changes, `## Access` for data changes.
  - Scheduler (`factory-scheduler.yml`): dispatches `ready` issues when dependencies are merged and a lane is free (database 1, shared 1, web 2), at most 3 builds, and writes the "Factory state" issue with a low-queue warning below 5 approved specs. `factory-sync.yml` merges main into conflicting factory PRs and keeps both sides in `i18n.ts` and `index.ts`. Repo variables: `FACTORY_SCHEDULER=off`, `FACTORY_MAX_PARALLEL`, `FACTORY_WEB_LANES`, `FACTORY_MIN_QUEUE`.
  - Risk-tiered review: risky spec PRs get the architect agent (`factory-architect.yml`) and the `risk-high` label; risky builds get stage 1 spec compliance and stage 2 code quality.
  - CI noise: main runs are no longer cancelled; the scheduler deletes phantom bot-triggered `pull_request` CI runs with no jobs.
  - Allowlists: `npx tsc`, `npx eslint`, `find`, `check-migrations.sh`, `destructive-sql.mjs` and the wiring check for the build agents; gate logs move to `.factory-tmp/` so the debugger can read them.
- 2026-11-28: the factory moved to [nhanquy-tran/ai-factory](https://github.com/nhanquy-tran/ai-factory) `v1`. This repo keeps `.factory/config.yml`, `.factory/overlay/` and thin caller workflows; `.github/scripts/vercel-ignore.sh` stays (Vercel runs it). Reviews use DeepSeek while the Claude key is low (`FACTORY_REVIEW_PROVIDER=deepseek`).
