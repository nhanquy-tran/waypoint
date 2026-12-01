# Waypoint architecture

Waypoint helps secondary-school students (grades 6 to 12, in Vietnam) find a direction: a short quiz turns into a career map, which leads to subject tasters, real activities, reflections and other students to learn with. Counselors follow the students of their campus, partner organisations publish activities, and admins run the platform. Every screen is in English and Vietnamese.

This document has four parts:

1. **High-level architecture**: the system, its users and its parts.
2. **Detailed design**: how each area works.
3. **Decisions**: what was decided, and why.
4. **Known gaps**: what is built but not finished.

The behaviour of every feature is specified in `openspec/specs/<capability>/spec.md`. Those specs are the source of truth, and this document links to them rather than repeating them. For the list of features, see [user-story-map.md](user-story-map.md).

---

## 1. High-level architecture

### 1.1 System context

```mermaid
flowchart LR
  student([Student])
  counselor([Counselor])
  partner([Partner organisation])
  admin([Admin])
  visitor([Visitor])

  subgraph vercel[Vercel, region sin1]
    web[Waypoint web app<br/>Next.js 16]
  end

  subgraph supabase[Supabase]
    auth[Supabase Auth]
    db[(Postgres<br/>RLS on every table)]
  end

  google[Google OAuth]
  claude[Anthropic API<br/>Claude Haiku 5.5]
  github[GitHub<br/>CI, migrations, AI factory]

  visitor --> web
  student --> web
  counselor --> web
  partner --> web
  admin --> web
  web -- session cookies --> auth
  auth -- OAuth --> google
  web -- user's session, RLS --> db
  web -- server-side only --> claude
  github -- deploys main --> vercel
  github -- supabase db push --> db
```

| Actor | What they do |
|---|---|
| Visitor | Reads the landing, about, privacy and terms pages, and signs in. |
| Student (default role) | Takes the Discover quiz, gets a career map, tries subjects, saves activities, writes reflections, finds other students on LinkUp. |
| Counselor | Sees the students of their own campus, filters them, reviews a student's career map and leaves a note. |
| Partner | Keeps an organisation profile, posts real activities, sees anonymous engagement counts. |
| Admin | Sees platform numbers, lists users and changes roles (every change is audited). |

### 1.2 Containers

```mermaid
flowchart TB
  subgraph browser[Browser]
    html[Server-rendered HTML<br/>plain forms and links]
    islands[Two client components:<br/>quiz chat panel, saved toast]
  end

  subgraph next[apps/web: Next.js App Router on Vercel]
    proxy[proxy.ts<br/>session refresh, auth guard,<br/>language switch]
    pages["Pages (app)/*<br/>server components"]
    actions[Server actions<br/>lib/actions]
    routes[Route handlers<br/>/api/quiz-chat, /auth/*, /login/google]
    repo[Student repository<br/>lib/data/student-repo]
    ai[AI adapter<br/>lib/ai/claude]
  end

  shared[packages/shared<br/>quiz, rule-based map, radar, match,<br/>tasters, achievements, i18n]

  subgraph pg[Supabase Postgres]
    tables[(13 tables, RLS)]
    fns[security-definer functions<br/>quota, roles, aggregates, deletion]
  end

  anthropic[Anthropic API]

  html --> proxy --> pages
  html -- form POST --> actions
  islands -- fetch --> routes
  pages --> repo
  actions --> repo
  routes --> repo
  repo --> tables
  repo --> fns
  actions --> ai
  routes --> ai
  ai --> anthropic
  pages --> shared
  actions --> shared
```

| Container | Technology | Responsibility |
|---|---|---|
| `apps/web` | Next.js 16 (App Router), React 19, TypeScript strict | Every page, form, server action and API route; the only code that talks to Supabase and Anthropic. |
| `packages/shared` | TypeScript, no runtime dependencies | Pure domain logic: the six quiz questions and their validation, the rule-based career map, radar axes and gaps, match scores, tasters, the getting-started checklist, achievements, and the EN/VI dictionary. Used by the web app and its tests. |
| Supabase Auth | Google OAuth and email + password | Identity. A trigger creates the `profiles` row on sign-up. |
| Supabase Postgres | Postgres with row-level security | All data. Limits, role checks, aggregates and deletion live here, so they hold even if the app has a bug. |
| Anthropic API | Claude Haiku 5.5 | Career map generation and the quiz helper chat. Called only from the server. |
| GitHub Actions | CI, `supabase-migrate`, factory workflows | Checks every PR; applies migrations to the live database on merge; runs the AI factory that built the app. |
| Vercel | Serverless Next.js, region `sin1` (Singapore) | Hosts the app; deploys `main` automatically. `vercel-ignore.sh` skips deploys when only docs or specs changed. |

### 1.3 Repository layout

```
apps/web/
  src/proxy.ts                 middleware: session, guard, ?lang= switch
  src/app/                     routes: public pages, (app)/ signed-in pages, api/, auth/, login/
  src/components/              one view component per page (pure: props in, markup out)
  src/lib/
    actions/                   server actions (student, staff) and redirect/flash helpers
    auth/                      guard (allow / sign in / dashboard) and sign-in flows
    ai/claude.ts               the one Anthropic adapter
    career-map/generate.ts     AI map with rule-based fallback
    data/student-repo.ts       the one repository; fake-supabase.ts for tests
    quiz/, quiz-chat/, tasters/, linkup/, progress/, counselor/, charts/, settings/
    supabase/                  server client, env checks
packages/shared/src/           domain logic and i18n (see 1.2)
supabase/migrations/           SQL migrations (tables, RLS, functions, seed)
supabase/tests/                database tests running every migration in PGlite
openspec/specs/                56 capability specs: current behaviour
openspec/changes/archive/      every change as built (proposal, design, tasks)
docs/                          this file, user story map, decisions, platform notes, build log
.factory/, .github/workflows/  the AI factory configuration and workflows
```

---

## 2. Detailed design

### 2.1 Request flow and the auth guard

Every request passes through `proxy.ts` (Next.js middleware). It:

1. refreshes the Supabase session cookies;
2. asks `lib/auth/guard.ts` what to do with the path:

   | Path | Signed out | Signed in |
   |---|---|---|
   | `/`, `/about`, `/privacy`, `/terms`, `/auth/*` | allow | allow |
   | `/login` | allow | send to `/dashboard` |
   | Student pages (`/dashboard`, `/discover`, …) | send to `/login?next=…` | allow |
   | `/counselor/*` | sign in | counselor or admin, else `/dashboard` |
   | `/partner/*` | sign in | partner or admin, else `/dashboard` |
   | `/admin/*` | sign in | admin, else `/dashboard` |

3. handles `?lang=en|vi` for signed-in users on app pages: it writes `profiles.language` and answers with a 303 redirect to the same page without the parameter. Public pages read `?lang=` directly.
4. sets an `x-pathname` header so the layout can mark the current page in the navigation.

The guard is only a convenience. The real access control is RLS and the role checks inside the database functions, so a page that slips past the guard still gets no data.

`next` redirect targets are checked to stay on this site (`sign-in` spec).

### 2.2 Rendering and forms

- **Server-rendered by default.** Pages are async server components. Each loads its data through the repository and passes plain props to a view component in `components/`. View components are pure functions of their props, which makes them easy to test with `renderToStaticMarkup`.
- **Forms without JavaScript.** Writes are HTML forms posting to server actions. An action validates the form, calls the repository, gets back a typed result, and redirects with a short code: `?ok=1` or `?error=<code>`. `lib/actions/redirects.ts` builds the redirect and reads the code back, so the URL can only ever carry known codes (`student-forms` spec).
- **Two client components only.**
  - `QuizChatPanel` calls `/api/quiz-chat` with `fetch`.
  - `SavedToast` shows "Saved." when `?ok=1` is present. It is a client component because the signed-in layout does not re-render after a server-action redirect.
- **URL state.** Filters, tabs, search, quiz steps and taster answers all live in the query string (GET forms), so they survive a refresh and the back button and need no client state.
- **Charts are hand-made SVG** (`lib/charts/`): the radar (six axes, the student against the themes) and the radial skills map, with label wrapping. No chart library.

### 2.3 Data model

```mermaid
erDiagram
  profiles ||--o| quiz_responses : "latest answers"
  profiles ||--o{ career_maps : "history (ai | rules)"
  profiles ||--o{ saved_activities : saves
  activities ||--o{ saved_activities : "saved as"
  organisations ||--o{ activities : publishes
  profiles ||--o| organisations : "partner owns"
  profiles ||--o{ reflections : writes
  saved_activities |o--o{ reflections : "optionally about"
  profiles ||--o| linkup_profiles : "LinkUp profile"
  profiles ||--o{ intro_requests : "sends / receives"
  profiles ||--o| map_reviews : "reviewed (student)"
  profiles ||--o{ ai_usage : "daily quota"
  profiles ||--o{ audit_log : "actor / target"
```

| Table | Holds | Who reads | Who writes |
|---|---|---|---|
| `profiles` | Display name, email, role, campus, grade, language | Self; counselors (students of their campus); admins via a function | Self (name, campus, grade, language); role only through `admin_set_role` |
| `quiz_responses` | One answer set per student (six questions), replaced on retake | Self | Self |
| `career_maps` | Every map a student gets, with source `ai` or `rules` | Self; counselors of the campus | Self, through the server |
| `activities` | Catalogue: 12 seeded examples and partners' real activities | Every signed-in user | Service role (examples); the owning partner |
| `saved_activities` | A student's saved activity with status saved / in progress / completed | Self; counselors; partners as anonymous counts | Self |
| `reflections` | Private notes, optionally linked to one of the student's saved activities | Self only (never counselors) | Self |
| `linkup_profiles` | What a student is looking for, a project, interests, visibility | Self; visible profiles through `linkup_directory` (no email) | Self |
| `intro_requests` | Introduction requests and their answer | The two students only | Sender creates; only the recipient answers |
| `map_reviews` | A counselor's status (reviewed or needs discussion) and note | The student and counselors of the campus | Counselors of the campus |
| `organisations` | One partner organisation profile | Every signed-in user | The owning partner |
| `ai_usage` | Uses per student, per kind (`chat`, `map`), per UTC day | Nobody directly | Only `consume_ai_quota` |
| `audit_log` | Every role change | Admins | Only `admin_set_role` |
| `error_log` | Deduplicated server errors, with no personal data | Admins | Only `log_error` |

Rules that apply to every table (`supabase/CLAUDE.md`):

- RLS is on, and students reach only their own rows (`user_id = auth.uid()`).
- Role checks use `current_app_role()`, campus checks use `current_campus()`, and column-level `update` grants limit what users may edit.
- Security-definer functions set `search_path = ''` and are granted only to the callers that need them.
- Migrations are additive. Anything that drops or renames waits for the owner.

### 2.4 Database functions

Logic that must hold under concurrency, or that crosses RLS boundaries, lives in SQL:

| Function | Purpose |
|---|---|
| `handle_new_user` | Trigger: creates the profile on sign-up (role `student`). |
| `current_app_role`, `current_campus` | The caller's role and campus, for policies. |
| `guard_staff_campus` | Trigger: staff cannot change their own campus, because counselor access depends on it. |
| `consume_ai_quota`, `ai_quota_remaining` | Atomic daily quota: 30 chat messages and 3 career maps per student per UTC day. One conditional upsert, so concurrent calls cannot overshoot. Fails closed. |
| `latest_career_map` | The student's newest map. |
| `linkup_directory` | Visible LinkUp profiles without email. |
| `send_intro_request`, `answer_intro_request`, `intro_contact` | The intro flow. `intro_contact` reveals both emails only after acceptance. |
| `counselor_cohort_summary`, `counselor_students` | Campus aggregates, computed in SQL (one row per student, at most 500). |
| `partner_activity_stats` | Saved, completed and distinct-student counts per activity, anonymous. |
| `admin_overview`, `admin_list_users`, `admin_set_role` | Admin numbers, user list with filters, and role change with an audit row. An admin cannot demote themselves. |
| `ai_usage_daily`, `log_error` | Monitoring: AI use per day and the error log. |
| `delete_my_account` | Deletes the caller and everything linked to them. |

### 2.5 Roles and access

| | Student | Counselor | Partner | Admin |
|---|---|---|---|---|
| Student pages (dashboard to settings) | ✔ | ✔ | ✔ | ✔ |
| Own quiz, maps, activities, reflections, LinkUp | ✔ | ✔ | ✔ | ✔ |
| Students of own campus: profile, maps, saved activities | | ✔ | | |
| Students' reflections and AI usage | never | never | never | never |
| Review a student's map | | ✔ (own campus) | | |
| Organisation profile, own activities, anonymous stats | | | ✔ | |
| Platform numbers, user list, change roles, audit log | | | | ✔ |

Only an admin changes a role (ADR 0004). A counselor needs a campus, and only the server can set a staff member's campus.

### 2.6 Discover quiz and career map

```mermaid
sequenceDiagram
  actor S as Student
  participant P as /discover (server)
  participant A as submitQuiz action
  participant G as generateCareerMap
  participant DB as Postgres
  participant C as Claude Haiku 5.5

  S->>P: GET /discover?step=n&draft=…
  P-->>S: one question, answers so far kept in the URL
  S->>P: Next (GET form) … review step
  S->>A: POST answers
  A->>A: validate six questions (shared/quiz)
  A->>DB: upsert quiz_responses
  A->>G: answers + language
  G->>DB: consume_ai_quota('map')
  alt quota left
    G->>C: system prompt (JSON shape) + answers only
    C-->>G: JSON
    G->>G: parseCareerMap (validate, normalise)
    G->>DB: insert career_maps (source ai)
  else quota used, AI error, timeout or invalid JSON
    G->>G: buildRuleBasedMap (shared/rule-map)
    G->>DB: insert career_maps (source rules)
  end
  A-->>S: 303 to /career-map
```

- **Quiz.** Six questions: interests, strengths, team role, work style, values and goals, each with option limits. Interests can carry a short note. The draft is carried in the URL (base64url JSON) and checked against tampering (`quiz-navigation`). The review step lists every answer, and each one has an Edit link that reopens its question with the answers kept.
- **Quiz helper chat.**
  - The chat panel sits beside each question and posts to `/api/quiz-chat`.
  - The handler checks the session (401) and the request (400), then consumes one `chat` unit: 429 when the quota is used up, 503 when the quota check itself fails.
  - If the model fails, the student still gets a 200 with a fixed fallback reply.
  - The prompt names the question, keeps only a bounded and cleaned history, and strips personal data (`quiz-chat`).
- **Career map.**
  - A summary and three ranked themes, each with why, subjects, technical skills and soft skills.
  - A radar compares the student's six-axis shape (strengths weigh more than interests) with the themes' shape, followed by the widest gaps.
  - A radial skills map shows each theme with its skills.
  - Maps without AI say so.
- **Regenerate.** Builds a new map from the saved answers. It never replaces an existing map with the rule-based fallback (`regenerate-map`).

### 2.7 AI gateway

One adapter, `lib/ai/claude.ts`:

- **Model and limits.** Model `claude-haiku-5-5`, a 20-second timeout, `max_tokens` 4000 for maps and 600 for chat.
- **One error type.** Every failure (missing key, timeout, API error, empty reply) becomes `AiUnavailable`, and callers have one fallback path.
- **Quota before calls.** The daily quota is consumed in the database before any call, and fails closed.
- **Prompt contents.** Prompts carry quiz answers and chat text only, never email, name or campus (ADR 0003).
- **Fallbacks.** Maps fall back to the rule-based map. Chat falls back to a friendly fixed message.

### 2.8 Explore and act

- **Try a subject.**
  - Twelve five-minute tasters, one per interest, each with three questions (choice or order).
  - The taster is a GET form, so answers and the check result live in the URL.
  - Order items are never shown in answer order. Results name each question ("Question 2: Not quite").
- **Activities.**
  - Tabs (all, saved, in progress, completed) and a search are links and GET forms.
  - Students save an activity, change its status or remove it. Categories are translated.
  - Saved progress survives when the catalogue entry or its partner is deleted.
- **Progress.**
  - Completion and counts, and the counselor's note.
  - A private reflection form with a daily prompt that changes once a day in Vietnam time, and the past reflections.
  - Achievements unlock at fixed thresholds: first quiz, map explorer, saver, finisher, reflector, deep thinker.
- **Dashboard.** Greeting, the five getting-started steps (sign in, profile, quiz, career map, save an activity) with the next step, quick actions, stats and recent achievements.

### 2.9 LinkUp (students connecting)

- **Profile.** A student fills in what they are looking for, a project and interests, and chooses whether to be visible.
- **Suggestions.**
  - Built from the visible directory (no emails), ranked by one of two scores (`match-scores`).
  - *Similar* is 60% shared themes and 40% shared interests (Jaccard). *Complementary* is how many of each student's weak axes (below 0.5) the other is strong on, averaged both ways.
- **Intro requests.**
  - A student asks another for an introduction with a topic and a short message, and only the recipient can accept or decline.
  - Emails are shown to both only after acceptance. There is no open chat between students (ADR 0002).

### 2.10 Staff areas

- **Counselor** (`/counselor`):
  - A campus summary (students, with a map, unreviewed, needs discussion, top themes and interests) and a student list filtered by grade and search. Both are aggregated in SQL.
  - The student page shows themes and saved activities, and a review form (status and note) that the student reads on their progress page. Reflections are never shown.
- **Partner** (`/partner`): the organisation profile form, an add-activity form, and per-activity saved, completed and student counts, plus a completion percentage. All counts are anonymous.
- **Admin** (`/admin`): the overview numbers, the user list with role and search filters, and a role change per user through `admin_set_role` (audited).
- **Staff form results.** An update that changes no row is reported as `not_found`, not as success, and redirect paths only use valid UUIDs (`staff-followups`).

### 2.11 Languages

- **One dictionary.** All copy lives in one typed dictionary (`packages/shared/src/i18n.ts`). Vietnamese is typed as `Record<MessageKey, string>`, so a missing translation fails the typecheck. Lookups fall back to English.
- **Where the language comes from.** It is stored on `profiles.language`. The switch in the header is a `?lang=` link handled by the proxy (2.1). Public pages use `?lang=` without storing it.
- **Domain content.** Quiz options, themes, tasters and achievements carry `{ en, vi }` inline. AI maps are generated in the student's language.

### 2.12 Privacy and account deletion

- **Data minimisation.** Only what a spec names is stored (ADR 0002).
- **Private by design.** Reflections and AI usage are private to the student, even from counselors.
- **Account deletion.** Settings, then type `DELETE`, then `delete_my_account`. It removes the auth user and everything linked by cascade. Notes and audit rows written by staff survive with the author set to null. Students' saved progress survives a partner's departure.
- **Errors.** The error log stores no personal data.

### 2.13 Deployment and environments

| Step | How |
|---|---|
| Code | A PR to `main` runs `ci.yml`: typecheck, lint, tests with coverage, build. |
| Database | Merging to `main` runs `supabase-migrate.yml` (`supabase db push`). Migrations are timestamped later than every existing file and never edited once applied. |
| App | Vercel builds `main` (region `sin1`, close to Vietnam). `vercel-ignore.sh` skips builds without app changes. |
| Secrets | Vercel and GitHub secrets only: Supabase URL and keys, `ANTHROPIC_API_KEY`, Supabase access token and database password. Missing configuration fails closed (`claude-adapter`). |

There is one live environment, and no separate staging project.

### 2.14 Testing

| Level | Tool | What |
|---|---|---|
| Domain | Vitest | `packages/shared`: quiz, rule map, radar, match, tasters, i18n parity |
| Server logic | Vitest with `fake-supabase.ts` | Actions, repository, map generation, chat handler, guard |
| Views | Vitest + `renderToStaticMarkup` | Every view component: content, links, forms, both languages |
| Database | Vitest + PGlite | Every migration applied in memory; RLS, functions, limits and grants tested as real users |

Every scenario in a spec names its test file. Tests are written before the code and are never weakened (test-first rule). The suite has about 315 tests.

---

## 3. Decisions

### 3.1 Architecture decision records

The records live in `docs/decisions/README.md`.

| # | Decision | Why |
|---|---|---|
| 0001 | **Stack:** Next.js, Supabase (Postgres, RLS, Auth with Google and email), a shared TypeScript package, Vitest with PGlite, `@anthropic-ai/sdk`, npm workspaces. | One language end to end. Managed auth and database. RLS puts access rules next to the data. PGlite runs real Postgres in tests without Docker. |
| 0002 | **Users are minors:** store only what a spec names; deletion removes everything; emails only after an accepted intro; no open chat between students. | Safety and privacy for children come before features. |
| 0003 | **One AI gateway:** Claude Haiku 5.5, server-side; per-student daily limits in the database, failing closed; prompts carry answers and chat text only; rule-based map when the model fails. | Cost and abuse control. No personal data reaches the model. The app works without AI. |
| 0004 | **Roles on the profile:** student (default), counselor, partner, admin; only the server and an admin action change a role. | A simple role model that RLS can check. No self-promotion. |
| 0005 | **Bilingual by construction:** every string in EN and VI from one typed dictionary; language stored on the profile. | Vietnamese students and English-speaking staff. The type system catches a missing translation. |

### 3.2 Design decisions taken while building

These came from specs, review gates or live testing. Most are recorded in `docs/platform-notes.md` or in the archived change designs.

| Decision | Reason |
|---|---|
| **Aggregate in SQL, never in TypeScript** (counselor list, cohort summary, admin overview, partner stats) | PostgREST returns at most 1000 rows per request. Aggregating a growing table in code silently undercounts. |
| **Limits are atomic SQL** (`consume_ai_quota` conditional upsert) | Count-then-insert in code lets concurrent requests exceed the limit. |
| **Staff cannot change their own campus** (trigger) | Counselor access compares rows to the caller's campus. Found by the review gate (#36). |
| **Rule-based career map as a first-class fallback** | The core journey must work when the AI is down, over quota or returns invalid JSON. |
| **Regenerate never downgrades** an AI map to rules | A failed regeneration should not replace a good map with a worse one. |
| **Validate AI output** (`parseCareerMap`) before storing | Model output is untrusted. Malformed maps are rejected without throwing. |
| **Quiz drafts and filters in the URL** | No client state or draft table. Back, refresh and Edit links just work. Drafts are validated against tampering. |
| **Server components and plain forms, two client islands** | Less JavaScript on low-end phones, simpler tests. Only chat and the saved toast need the client. |
| **Form results as redirect codes** (`?ok=1`, `?error=code`) | Feedback survives the redirect, and only known codes are ever read back. |
| **303 for redirects after a POST** | A 307 repeats the POST at the target. It broke Google sign-in. |
| **Language switch in the proxy** | One place writes the preference before any page renders. The old link did nothing for signed-in users. |
| **Quiz chat input outside the quiz form** (detached `form` attribute) | Otherwise the chat text was sent with the GET form and landed in the URL. |
| **Hand-made SVG charts** | Two small charts do not justify a library. Full control over labels and accessibility. |
| **One repository with typed errors** (`student-repo`) | Pages and actions never touch Supabase directly or throw. Tests swap in a fake client. |
| **Database tests in PGlite** | RLS and functions are tested as real roles on every PR, with no hosted database. |
| **Vercel region `sin1`** | Closest region to Vietnamese users. |

### 3.3 How the app was built

Waypoint was built by the AI factory (`nhanquy-tran/ai-factory`, configured in `.factory/`) between 27 and 28 November 2026. The build used 57 issues, at about $10 of DeepSeek build agents and $6 of Claude Sonnet reviews.

Each feature went through the same pipeline:

1. issue;
2. OpenSpec change (proposal, design, delta spec);
3. test writer;
4. developer;
5. CI and a two-stage review gate;
6. merge and archive.

`docs/BUILD-LOG.md` has the run, the gate fixes and the costs. A manual walkthrough on 28 to 29 November fixed the issues a live test found: the language switch, quiz edit links, taster layout, staff pages and the phone header.

---

## 4. Known gaps

| Gap | Effect | Where |
|---|---|---|
| The admin monitoring view is built but not on any page; nothing calls `log_error` yet | Admins cannot see AI use per day or server errors | `components/monitoring-view.tsx`, `monitoring` spec |
| The inspiration gallery is built but not on any page | Students don't see the real people working in their themes | `components/inspiration-gallery.tsx`, `inspiration` spec |
| Admins see the Counselor and Partner links, but the database functions accept only those exact roles | An admin gets an empty counselor list and cannot save a partner profile | `lib/nav.ts`, `lib/auth/guard.ts` against `counselor_students`, `partner_organisations` |
| The counselor student page reads the whole activity catalogue to name saved activities | Fine at today's size; past 1000 activities some titles would be missing | `app/(app)/counselor/students/[id]/page.tsx` |
| Example activities' titles and descriptions are English only | Vietnamese students see English text in the catalogue | `example_activities` migration |
| One environment | No staging; migrations apply straight to production | 2.13 |
