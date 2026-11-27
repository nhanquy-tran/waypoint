# Decisions

| # | Decision | Read it when you touch |
|---|---|---|
| 0001 | Stack: Next.js (apps/web), Supabase Postgres with RLS and Supabase Auth (Google and email + password), shared TypeScript package, Vitest with PGlite for database tests, `@anthropic-ai/sdk` for the in-app AI; npm workspaces | dependencies, tooling |
| 0002 | Users are minors: store only what a spec names; account deletion removes everything linked to the user; another student's email is shown only after an accepted intro request; no open chat between students | any stored data, LinkUp, deletion |
| 0003 | In-app AI runs on Claude Haiku 5.5 through one server-side gateway: per-student daily limits (chat messages, career maps) enforced in the database, fail closed; prompts carry quiz answers and chat text only, never email or campus; when the model fails, the rule-based career map is used | AI, career map, quiz chat |
| 0004 | Roles are student (default), counselor, partner, admin, stored on the profile; only the server (service role, admin action) changes a role | roles, counselor, partner, admin |
| 0005 | Every user-facing string is in English and Vietnamese, from one typed dictionary in `packages/shared`; the language is stored on the profile | UI copy, i18n |

Factory decisions (DeepSeek build agents, budget gate, off-peak pricing) follow Family Chores' `docs/experiment/DECISIONS.md` (D1–D20).
