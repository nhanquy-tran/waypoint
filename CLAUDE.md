# Waypoint: agent instructions

Career exploration for high school students (grades 6–12): a short quiz, an AI-written career map, five-minute subject tasters, activities, reflections and LinkUp (finding teammates). Counselors, partners and admins have their own views. A Next.js app plus Supabase, built by the AI factory: build agents run on DeepSeek, specs and the merge gate are Claude on the desktop.

## Where things are

| What | Where |
|---|---|
| Current behaviour (source of truth) | `openspec/specs/<capability>/spec.md` |
| Work in progress | `openspec/changes/<name>/` (proposal, design, tasks, delta specs, NOTES) |
| Platform facts that caused bugs before | `docs/platform-notes.md` (always read) |
| Decisions | `docs/decisions/README.md` |
| Area rules | `apps/web/CLAUDE.md`, `supabase/CLAUDE.md` |
| Backlog and build log | `docs/BUILD-LOG.md` |
| The AI factory (workflows, gates, agent prompts) | [nhanquy-tran/ai-factory](https://github.com/nhanquy-tran/ai-factory) at the version in `.factory/config.yml`; app settings in `.factory/config.yml`, app rules per agent in `.factory/overlay/`. Run `npm run factory:core` to get the prompts locally in `.factory/core/`. |

## Commands

- `npm install` at the root (npm workspaces)
- `npm run check`: typecheck + lint + unit tests. Must pass before you finish.
- `npm run build`: builds the web app
- `npx vitest run <file>`: run one test file

## Rules

1. **Privacy (decision 0002)**: users are minors. Store only what a spec names. Never send email, campus or other identifiers to an AI model; prompts carry quiz answers and chat text only. Peers see another student's email only after an accepted intro request.
2. **Security**: RLS on every table. Students reach only their own rows; counselors read students of their school through policies, never through the service role in a page. Roles change only through the server. Never commit secrets; `.env.example` holds names only.
3. **AI (decision 0003)**: every model call goes through the AI gateway, which enforces per-student daily limits and fails closed. A failed or unavailable model gives the rule-based fallback, never an error page.
4. **Test-first**: tests for each scenario come before the implementation. Never delete or weaken tests written by the test writer.
5. **Bilingual**: every user-facing string exists in English and Vietnamese; no hard-coded copy in components.
6. **Simplicity**: no new service, library or infrastructure without a reason recorded in `docs/decisions/`.
7. TypeScript strict, no `any`. Comments only for complex code.

## Definition of done

All scenarios tested, `npm run check` and `npm run build` pass, tasks ticked, NOTES.md written.
