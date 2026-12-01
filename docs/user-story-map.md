# Waypoint user story map

Everything Waypoint does, organised by who uses it and in what order. Read across a row to follow a user's journey, and down a column to see the stories that make up one step.

**Status:** ✅ live on the deployed site · 🟡 built and tested but not shown on any page yet

The **Spec** column names the capability in `openspec/specs/<spec>/spec.md` that holds the exact behaviour and its test scenarios. How it all works is in [architecture.md](architecture.md).

---

## 1. Overview

```mermaid
mindmap
  root((Waypoint))
    Visitor
      Landing page
      About, privacy, terms
      Sign in with Google or email
    Student
      Get started
        Dashboard and checklist
        Profile and language
      Discover
        Six-question quiz
        AI helper chat
      Career map
        Three ranked themes
        Radar and skills map
        Regenerate
      Explore
        Subject tasters
        Activity catalogue
      Act and reflect
        Saved activities and status
        Reflections and daily prompt
        Achievements
      Connect
        LinkUp profile
        Suggestions
        Intro requests
      Account
        Settings
        Delete account
    Counselor
      Campus summary
      Student list and filters
      Student detail and review
    Partner
      Organisation profile
      Post activities
      Anonymous engagement
    Admin
      Platform numbers
      Users and roles
      Audit log
      Monitoring
```

---

## 2. Student journey

The backbone, left to right, is the path a student takes:

| 1. Arrive | 2. Get started | 3. Discover | 4. Understand my map | 5. Explore | 6. Act | 7. Reflect and grow | 8. Connect | 9. Manage my account |
|---|---|---|---|---|---|---|---|---|
| Landing, sign-in | Dashboard, profile | Quiz, helper chat | Career map | Tasters, catalogue | Saved activities | Progress, achievements | LinkUp | Settings |

### 2.1 Arrive

| Story | Status | Page | Spec |
|---|---|---|---|
| As a visitor, I see what Waypoint is and how it helps, in English or Vietnamese, and can start. | ✅ | `/` | `landing` |
| As a visitor or parent, I read about, privacy and terms pages in my language. | ✅ | `/about`, `/privacy`, `/terms` | `public-pages` |
| As a student, I sign in with Google or with email and password. | ✅ | `/login` | `sign-in` |
| As a student, if I mistype my email sign-in, I'm told it failed without revealing which part was wrong. | ✅ | `/login` | `sign-in` |
| As a student, after signing in I land where I was going, never on another site. | ✅ | `/auth/callback` | `sign-in`, `auth-guard` |
| As a signed-in student, opening the login page takes me to my dashboard. | ✅ | proxy | `auth-guard` |

### 2.2 Get started

| Story | Status | Page | Spec |
|---|---|---|---|
| As a student, I see a greeting and how far I am through five getting-started steps, with the next step to take. | ✅ | `/dashboard` | `dashboard-view`, `getting-started` |
| As a student, I have quick links to the quiz, my map, activities and LinkUp. | ✅ | `/dashboard` | `dashboard-view` |
| As a student, I see my stats and my most recent achievements. | ✅ | `/dashboard` | `dashboard-view`, `achievements` |
| As a student, I fill in my name, campus, grade and language. | ✅ | `/settings` | `settings`, `profile-input` |
| As a student, I switch between English and Vietnamese from any page, and it is remembered. | ✅ | header | `app-shell`, `i18n` |

### 2.3 Discover

| Story | Status | Page | Spec |
|---|---|---|---|
| As a student, I answer six questions, one at a time: interests, strengths, team role, work style, values and goals. | ✅ | `/discover` | `quiz`, `quiz-view` |
| As a student, I see my progress through the quiz and can only move on when the question is complete. | ✅ | `/discover` | `quiz-navigation` |
| As a student, I add a short note to each interest I pick. | ✅ | `/discover` | `quiz-view` |
| As a student, I go back and forth without losing my answers, even after a refresh. | ✅ | `/discover` | `quiz-navigation` |
| As a student, I ask an AI helper beside the question when I'm unsure what to pick. | ✅ | `/discover` | `quiz-chat`, `quiz-chat-api`, `chat-panel` |
| As a student, when I've used today's 30 chat messages or the AI is down, I get a clear message instead of an error. | ✅ | `/discover` | `quiz-chat-api`, `ai-gateway` |
| As a student, I review all my answers and edit any of them before submitting. | ✅ | `/discover` | `quiz-view` |
| As a student, I submit and land on my career map; if something fails I'm told which step. | ✅ | `/discover` | `quiz-submit`, `quiz-responses` |
| As a student, I retake the quiz and my new answers replace the old ones. | ✅ | `/discover` | `quiz-responses` |

### 2.4 Understand my map

| Story | Status | Page | Spec |
|---|---|---|---|
| As a student, I get a career map with a summary and three ranked themes, each with why it fits, subjects, technical skills and soft skills. | ✅ | `/career-map` | `career-map-view`, `career-map-generation` |
| As a student, I still get a map when the AI is unavailable or over its limit, and I'm told it wasn't made by AI. | ✅ | `/career-map` | `career-map`, `career-map-generation` |
| As a student, I see a radar of my shape against my themes' shape, with a legend. | ✅ | `/career-map` | `radar-chart`, `skills-radar` |
| As a student, I see where my themes reach further than me ("89 points apart"). | ✅ | `/career-map` | `skills-radar`, `career-map-view` |
| As a student, I see a skills map from me to my themes to their skills. | ✅ | `/career-map` | `skills-map` |
| As a student, I regenerate my map from my saved answers (up to 3 maps a day); a failure never replaces a good map. | ✅ | `/career-map` | `regenerate-map`, `ai-gateway` |
| As a student, all my past maps are kept and the latest is shown. | ✅ | `/career-map` | `career-maps` |
| As a student, I see real people who work in my themes, from Vietnam and abroad. | 🟡 | (not on a page) | `inspiration` |

### 2.5 Explore

| Story | Status | Page | Spec |
|---|---|---|---|
| As a student, I see twelve five-minute subject tasters, one per interest. | ✅ | `/try` | `taster-views`, `subject-tasters` |
| As a student, I answer three questions in a taster (choose or put in order) and check them. | ✅ | `/try/[id]` | `subject-tasters`, `taster-views` |
| As a student, I see my score and which question was right or wrong, and I keep my answers. | ✅ | `/try/[id]` | `taster-views` |
| As a student, after a taster I say how it felt and am pointed to activities or more tasters. | ✅ | `/try/[id]` | `taster-views` |
| As a student, I browse a catalogue of activities with category, time commitment and skills, in my language. | ✅ | `/activities` | `activities-page`, `activities` |
| As a student, I search activities and filter by tab: all, saved, in progress, completed. | ✅ | `/activities` | `activities-page` |
| As a student, I can tell example activities from real partner activities. | ✅ | `/activities` | `activities-page` |

### 2.6 Act

| Story | Status | Page | Spec |
|---|---|---|---|
| As a student, I save an activity to my list. | ✅ | `/activities` | `activities` |
| As a student, I move a saved activity through saved, in progress and completed. | ✅ | `/activities` | `activities`, `activities-page` |
| As a student, I remove an activity from my list. | ✅ | `/activities` | `activities` |
| As a student, I keep my saved progress even if the activity or its partner disappears. | ✅ | data | `activities`, `partner-organisations` |
| As a student, every save shows a "Saved" confirmation, and errors say what went wrong. | ✅ | all forms | `student-forms`, `activities-page` |

### 2.7 Reflect and grow

| Story | Status | Page | Spec |
|---|---|---|---|
| As a student, I see my completion and counts of what I've done. | ✅ | `/progress` | `progress-view` |
| As a student, I read my counselor's review and note on my map. | ✅ | `/progress` | `progress-view`, `map-reviews` |
| As a student, I write private reflections, helped by a prompt that changes each day (Vietnam time). | ✅ | `/progress` | `progress-view`, `reflections` |
| As a student, I can link a reflection to one of my saved activities. | ✅ | `/progress` | `reflections` |
| As a student, I'm sure nobody else, not even my counselor, reads my reflections. | ✅ | data | `reflections`, `counselor-access` |
| As a student, I unlock achievements (first steps, map explorer, on my path, finisher, reflector, deep thinker). | ✅ | `/progress`, `/dashboard` | `achievements` |

### 2.8 Connect (LinkUp)

| Story | Status | Page | Spec |
|---|---|---|---|
| As a student, I set up a LinkUp profile (what I'm looking for, a project, interests) and choose whether others can see me. | ✅ | `/linkup?tab=profile` | `linkup-profiles`, `linkup-view` |
| As a student, I see suggested students who are like me (shared themes and interests). | ✅ | `/linkup` | `linkup-view`, `match-scores` |
| As a student, I see suggested students who complement me (strong where I'm weak). | ✅ | `/linkup` | `linkup-view`, `match-scores` |
| As a student, I never see another student's email in the directory. | ✅ | `/linkup` | `linkup-profiles` |
| As a student, I ask another student for an introduction, with a topic and a message. | ✅ | `/linkup` | `intro-requests` |
| As a student, I see the requests I've sent and received, and accept or decline the ones sent to me. | ✅ | `/linkup?tab=received`, `sent` | `intro-requests`, `linkup-view` |
| As a student, we both see each other's email only after I accept. | ✅ | `/linkup` | `intro-requests` |
| As a student, I'm guided to fill in my profile when I have no suggestions. | ✅ | `/linkup` | `linkup-view` |

### 2.9 Manage my account

| Story | Status | Page | Spec |
|---|---|---|---|
| As a student, I edit my profile; invalid fields are named one by one. | ✅ | `/settings` | `settings`, `profile-input` |
| As a student, I delete my account and everything linked to it by typing DELETE. | ✅ | `/settings` | `account-deletion`, `settings` |
| As a student, I sign out from any page. | ✅ | header | `app-shell`, `sign-in` |

---

## 3. Counselor journey

| 1. See my campus | 2. Find a student | 3. Review a student |
|---|---|---|

| Story | Status | Page | Spec |
|---|---|---|---|
| As a counselor, I see my campus summary: students, how many have a map, unreviewed, needing discussion. | ✅ | `/counselor` | `cohort-summary`, `counselor-view` |
| As a counselor, I see the most common themes and interests on my campus. | ✅ | `/counselor` | `cohort-summary` |
| As a counselor, I filter my students by grade and search by name or email. | ✅ | `/counselor` | `counselor-view` |
| As a counselor, I see each student's grade, map status, saved and completed counts and themes. | ✅ | `/counselor` | `counselor-view`, `staff-pages` |
| As a counselor, I open a student and see their themes and saved activities. | ✅ | `/counselor/students/[id]` | `counselor-view`, `counselor-access` |
| As a counselor, I mark a student's map reviewed or needing discussion, with a note they can read. | ✅ | `/counselor/students/[id]` | `map-reviews`, `staff-pages` |
| As a counselor, I only ever see students of my own campus, never their reflections or AI use. | ✅ | data | `counselor-access` |
| As a counselor, I cannot change my own campus to see another one. | ✅ | data | `counselor-access` |

## 4. Partner journey

| 1. Present my organisation | 2. Publish activities | 3. See engagement |
|---|---|---|

| Story | Status | Page | Spec |
|---|---|---|---|
| As a partner, I create and edit my organisation profile: name, logo emoji, description, contact email, website. | ✅ | `/partner` | `partner-organisations`, `admin-partner-views` |
| As a partner, I post real activities with title, description, category, time commitment and skills. | ✅ | `/partner` | `partner-organisations`, `staff-followups` |
| As a partner, I edit only my own activities. | ✅ | data | `partner-organisations` |
| As a partner, I see how many students saved and completed each activity, and the completion rate, without knowing who. | ✅ | `/partner` | `partner-organisations`, `admin-partner-views` |

## 5. Admin journey

| 1. Watch the platform | 2. Manage users | 3. Investigate |
|---|---|---|

| Story | Status | Page | Spec |
|---|---|---|---|
| As an admin, I see users by role, quizzes, career maps (total, today, last 7 days), connections, pending requests and today's AI uses. | ✅ | `/admin` | `admin-overview`, `admin-partner-views` |
| As an admin, I list users and filter them by role and by name or email. | ✅ | `/admin` | `staff-followups` |
| As an admin, I change a user's role; every change is recorded in an audit log. | ✅ | `/admin` | `admin-roles`, `staff-pages` |
| As an admin, I can't demote myself by mistake. | ✅ | `/admin` | `admin-roles` |
| As an admin, I see AI use per day and a deduplicated server error log without personal data. | 🟡 | (not on a page) | `monitoring` |
| As an admin, I can open the counselor and partner areas. | 🟡 | `/counselor`, `/partner` | `auth-guard` (the database still refuses admins there) |

---

## 6. Across the whole app

| Function | Status | Spec |
|---|---|---|
| Every page and message in English and Vietnamese, from one dictionary | ✅ | `i18n`, `landing`, `public-pages` |
| Navigation that shows staff areas by role and marks the current page | ✅ | `app-shell` |
| Pages guarded by sign-in and role before they load | ✅ | `auth-guard` |
| Per-student daily AI limits (30 chat messages, 3 maps), failing closed | ✅ | `ai-gateway`, `claude-adapter` |
| No personal data in AI prompts | ✅ | `quiz-chat`, `career-map-generation` |
| Form results reported through safe redirect codes and a "Saved" message | ✅ | `student-forms`, `student-pages`, `staff-followups` |
| One repository for all data access, with typed errors | ✅ | `student-repo` |
| Row-level security on every table | ✅ | every data spec |

---

## 7. Function map

Each screen, what it does, and the capabilities behind it.

| Screen | Who | Functions | Specs |
|---|---|---|---|
| `/` | everyone | Explain the app, start | `landing` |
| `/about`, `/privacy`, `/terms` | everyone | Information pages | `public-pages` |
| `/login` | visitors | Google and email sign-in | `sign-in` |
| `/dashboard` | signed in | Greeting, checklist, next step, quick actions, stats, achievements | `dashboard-view`, `getting-started`, `achievements` |
| `/discover` | signed in | Quiz steps, notes, helper chat, review and edit, submit | `quiz`, `quiz-view`, `quiz-navigation`, `quiz-chat*`, `chat-panel`, `quiz-submit`, `quiz-responses` |
| `/career-map` | signed in | Themes, radar, gaps, skills map, regenerate | `career-map*`, `radar-chart`, `skills-radar`, `skills-map`, `regenerate-map` |
| `/try`, `/try/[id]` | signed in | Taster list, questions, check, feedback | `subject-tasters`, `taster-views` |
| `/activities` | signed in | Catalogue, tabs, search, save, status, remove | `activities`, `activities-page` |
| `/progress` | signed in | Completion, counselor note, reflections, daily prompt, achievements | `progress-view`, `reflections`, `achievements`, `map-reviews` |
| `/linkup` | signed in | Suggestions (similar, complementary), requests in and out, profile | `linkup-*`, `match-scores`, `intro-requests` |
| `/settings` | signed in | Profile, language, delete account | `settings`, `profile-input`, `account-deletion` |
| `/counselor`, `/counselor/students/[id]` | counselor | Campus summary, list, filters, student detail, review | `counselor-*`, `cohort-summary`, `map-reviews`, `staff-pages` |
| `/partner` | partner | Organisation, add activity, engagement | `partner-organisations`, `admin-partner-views` |
| `/admin` | admin | Overview, users, role change | `admin-*`, `staff-followups` |
| `/api/quiz-chat` | signed in | AI helper replies with quota | `quiz-chat-api`, `ai-gateway`, `claude-adapter` |

---

## 8. Next slice

Built pieces to finish, and gaps found in testing (details in [architecture.md § 4](architecture.md#4-known-gaps)):

1. Show the inspiration gallery on the career map.
2. Put the monitoring view on the admin page, and call `log_error` from server failures.
3. Either hide the Counselor and Partner links from admins or let admins use those areas.
4. Translate the example activities' titles and descriptions.
5. Read only the saved activities' titles on the counselor's student page.
