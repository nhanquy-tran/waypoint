# Build log

Waypoint is built by the factory copied from Family Chores on 27 Nov 2026, with its improvements (D19 off-peak pricing, D20 DeepSeek balance gate, delete and limit spec rules). Build agents: DeepSeek v4 pro. Review: Claude Sonnet. Specs and gate: Claude on the desktop. Budget: builds stop when the DeepSeek balance falls below $5 (FACTORY_MIN_BALANCE_USD), i.e. $15 spent of the $20 top-up.

## Results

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
