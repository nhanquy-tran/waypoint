import type { CareerMap, QuizAnswers } from "@waypoint/shared";

// One place for the student pages to read and write their own data through the
// user's Supabase session (RLS applies), mapped to view shapes with typed errors.
// The client contract is minimal and structural so the real Supabase client and
// the test fake both satisfy it.

export type RepoError =
  | "unavailable"
  | "not_found"
  | "duplicate"
  | "quota"
  | "forbidden";

export type Result<T> =
  | { ok: true; value: T }
  | { ok: false; error: RepoError };

export type RepoQueryResult = {
  data: unknown;
  error: { code: string; message: string } | null;
  count: number | null;
};

export type RepoQueryBuilder = RepoQueryMethods & PromiseLike<RepoQueryResult>;

export type RepoQueryMethods = {
  select(columns?: string, options?: { count?: string; head?: boolean }): RepoQueryBuilder;
  eq(column: string, value: unknown): RepoQueryBuilder;
  order(column: string, options?: { ascending?: boolean }): RepoQueryBuilder;
  upsert(values: unknown, options?: { onConflict?: string }): PromiseLike<RepoQueryResult>;
  insert(values: unknown): PromiseLike<RepoQueryResult>;
  update(values: unknown): RepoQueryBuilder;
  delete(): RepoQueryBuilder;
  maybeSingle(): PromiseLike<RepoQueryResult>;
  single(): PromiseLike<RepoQueryResult>;
};

export type StudentRepoClient = {
  from(table: string): RepoQueryBuilder;
  rpc(name: string, args?: unknown): PromiseLike<RepoQueryResult>;
};

export type SavedStatus = "saved" | "in_progress" | "completed";

export type Profile = {
  email: string;
  displayName: string;
  campus: string | null;
  grade: number | null;
  language: "en" | "vi";
  role: "student" | "counselor" | "partner" | "admin";
};

export type StudentCounts = {
  quizzes: number;
  mapsViewed: number;
  saved: number;
  completed: number;
  reflections: number;
  connections: number;
};

export type Activity = {
  id: string;
  title: string;
  summary: string;
  category: string;
  commitment: string;
  skills: string[];
  isExample: boolean;
  organisationId: string | null;
};

export type Reflection = {
  id: string;
  body: string;
  activityId: string | null;
  createdAt: string;
};

export type ReviewNote = {
  status: "reviewed" | "needs_discussion";
  note: string;
};

export type StudentRepo = {
  profile(): Promise<Result<Profile>>;
  counts(): Promise<Result<StudentCounts>>;
  quizAnswers(): Promise<Result<QuizAnswers | null>>;
  saveQuizAnswers(answers: QuizAnswers): Promise<Result<null>>;
  latestMap(): Promise<
    Result<{ source: "ai" | "rules"; map: CareerMap; createdAt: string } | null>
  >;
  saveMap(source: "ai" | "rules", map: CareerMap): Promise<Result<null>>;
  activities(): Promise<Result<Activity[]>>;
  saved(): Promise<Result<Record<string, SavedStatus>>>;
  saveActivity(id: string): Promise<Result<null>>;
  setActivityStatus(id: string, status: SavedStatus): Promise<Result<null>>;
  removeActivity(id: string): Promise<Result<null>>;
  reflections(): Promise<Result<Reflection[]>>;
  addReflection(body: string, activityId?: string): Promise<Result<null>>;
  reviewNote(): Promise<Result<ReviewNote | null>>;
  directory(): Promise<Result<Record<string, unknown>[]>>;
  requests(): Promise<Result<Record<string, unknown>[]>>;
  sendIntro(recipient: string, topic: string, message: string): Promise<Result<null>>;
  answerIntro(id: string, accept: boolean): Promise<Result<null>>;
  introContact(id: string): Promise<Result<string>>;
  consumeQuota(kind: "chat" | "map"): Promise<Result<number>>;
  deleteAccount(confirmation: string): Promise<Result<null>>;
  updateProfile(value: Record<string, unknown>): Promise<Result<null>>;
};

export type LinkupProfile = {
  lookingFor: string;
  project: string;
  interests: string[];
  strengths: string[];
  visible: boolean;
};

export type SaveLinkupProfile = {
  saveLinkupProfile(value: LinkupProfile): Promise<Result<null>>;
};

// The repository the student pages use: everything a student can read and write,
// including their own LinkUp profile. Split out so the base `StudentRepo` stays
// unchanged for the existing consumers.
export type StudentRepoWithLinkup = StudentRepo & {
  linkupProfile(): Promise<Result<LinkupProfile | null>>;
  saveLinkupProfile(value: LinkupProfile): Promise<Result<null>>;
};

type ProfileRow = {
  id: string;
  email: string;
  display_name: string;
  campus: string | null;
  grade: number | null;
  language: "en" | "vi";
  role: Profile["role"];
};

type QuizResponseRow = { answers: QuizAnswers };

type CareerMapRow = { source: "ai" | "rules"; map: CareerMap; created_at: string };

type ActivityRow = {
  id: string;
  title: string;
  summary: string;
  category: string;
  commitment: string;
  skills: string[];
  is_example: boolean;
  organisation_id: string | null;
};

type SavedActivityRow = { activity_id: string; status: SavedStatus };

type ReflectionRow = {
  id: string;
  body: string;
  activity_id: string | null;
  created_at: string;
};

type ReviewRow = { status: ReviewNote["status"]; note: string };

type LinkupProfileRow = {
  looking_for: string;
  project: string;
  interests: string[];
  strengths: string[];
  visible: boolean;
};

type IntroRequestRow = {
  id: string;
  sender_id: string;
  recipient_id: string;
  topic: string;
  message: string;
  status: "pending" | "accepted" | "declined";
  created_at: string;
};

type Outcome =
  | { ok: true; data: unknown; count: number | null }
  | { ok: false; error: RepoError };

function queryError(error: { code: string; message: string } | null): RepoError | null {
  if (!error) return null;
  if (error.code === "23505") return "duplicate";
  if (error.code === "42501") return "forbidden";
  if (error.code === "P0001" && error.message.includes("ai_quota_exceeded")) return "quota";
  return "unavailable";
}

export function createStudentRepo(client: StudentRepoClient, userId: string): StudentRepoWithLinkup {
  async function run(fn: () => PromiseLike<RepoQueryResult>): Promise<Outcome> {
    try {
      const { data, error, count } = await fn();
      const mapped = queryError(error);
      if (mapped) return { ok: false, error: mapped };
      return { ok: true, data, count };
    } catch {
      return { ok: false, error: "unavailable" };
    }
  }

  function ok<T>(value: T): Result<T> {
    return { ok: true, value };
  }

  async function countOf(
    table: string,
    filters: { column: string; value: string }[] = [],
  ): Promise<{ count: number; error: RepoError | null }> {
    const outcome = await run(() => {
      let query = client.from(table).select("*", { count: "exact", head: true });
      for (const f of filters) query = query.eq(f.column, f.value);
      return query;
    });
    if (!outcome.ok) return { count: 0, error: outcome.error };
    return { count: typeof outcome.count === "number" ? outcome.count : 0, error: null };
  }

  return {
    async profile() {
      const outcome = await run(() => client.from("profiles").select().eq("id", userId).maybeSingle());
      if (!outcome.ok) return { ok: false, error: outcome.error };
      const row = outcome.data as ProfileRow | null;
      if (!row) return { ok: false, error: "not_found" };
      return ok({
        email: row.email,
        displayName: row.display_name,
        campus: row.campus,
        grade: row.grade,
        language: row.language,
        role: row.role,
      });
    },

    async counts() {
      const [quizzes, mapsViewed, saved, completed, reflections, connections] =
        await Promise.all([
          // Counselors can read other students' rows, so every count is limited to this user.
          countOf("quiz_responses", [{ column: "user_id", value: userId }]),
          countOf("career_maps", [{ column: "user_id", value: userId }]),
          countOf("saved_activities", [{ column: "user_id", value: userId }]),
          countOf("saved_activities", [{ column: "user_id", value: userId }, { column: "status", value: "completed" }]),
          countOf("reflections", [{ column: "user_id", value: userId }]),
          // RLS limits intro_requests to the user's own; only accepted ones are connections.
          countOf("intro_requests", [{ column: "status", value: "accepted" }]),
        ]);
      const firstError = [quizzes, mapsViewed, saved, completed, reflections, connections]
        .map((entry) => entry.error)
        .find((error): error is RepoError => error !== null);
      if (firstError) return { ok: false, error: firstError };
      return ok({
        quizzes: quizzes.count,
        mapsViewed: mapsViewed.count,
        saved: saved.count,
        completed: completed.count,
        reflections: reflections.count,
        connections: connections.count,
      });
    },

    async quizAnswers() {
      const outcome = await run(() =>
        client.from("quiz_responses").select("answers").eq("user_id", userId).maybeSingle(),
      );
      if (!outcome.ok) return { ok: false, error: outcome.error };
      const row = outcome.data as QuizResponseRow | null;
      return ok(row ? row.answers : null);
    },

    async saveQuizAnswers(answers) {
      const outcome = await run(() =>
        client.from("quiz_responses").upsert(
          { user_id: userId, answers },
          { onConflict: "user_id" },
        ),
      );
      return outcome.ok ? ok(null) : { ok: false, error: outcome.error };
    },

    async latestMap() {
      const outcome = await run(() => client.rpc("latest_career_map"));
      if (!outcome.ok) return { ok: false, error: outcome.error };
      const row = (Array.isArray(outcome.data) ? outcome.data[0] : outcome.data) as
        | CareerMapRow
        | null
        | undefined;
      if (!row) return ok(null);
      return ok({ source: row.source, map: row.map, createdAt: row.created_at });
    },

    async saveMap(source, map) {
      const outcome = await run(() =>
        client.from("career_maps").insert({ user_id: userId, source, map }),
      );
      return outcome.ok ? ok(null) : { ok: false, error: outcome.error };
    },

    async activities() {
      const outcome = await run(() => client.from("activities").select());
      if (!outcome.ok) return { ok: false, error: outcome.error };
      const rows = (outcome.data ?? []) as ActivityRow[];
      return ok(
        rows.map((row) => ({
          id: row.id,
          title: row.title,
          summary: row.summary,
          category: row.category,
          commitment: row.commitment,
          skills: row.skills,
          isExample: row.is_example,
          organisationId: row.organisation_id ?? null,
        })),
      );
    },

    async saved() {
      const outcome = await run(() => client.from("saved_activities").select().eq("user_id", userId));
      if (!outcome.ok) return { ok: false, error: outcome.error };
      const rows = (outcome.data ?? []) as SavedActivityRow[];
      const record: Record<string, SavedStatus> = {};
      for (const row of rows) record[row.activity_id] = row.status;
      return ok(record);
    },

    async saveActivity(id) {
      const outcome = await run(() =>
        client.from("saved_activities").insert({
          user_id: userId,
          activity_id: id,
          status: "saved",
        }),
      );
      return outcome.ok ? ok(null) : { ok: false, error: outcome.error };
    },

    async setActivityStatus(id, status) {
      const outcome = await run(() =>
        client
          .from("saved_activities")
          .update({ status, updated_at: new Date().toISOString() })
          .eq("user_id", userId)
          .eq("activity_id", id),
      );
      return outcome.ok ? ok(null) : { ok: false, error: outcome.error };
    },

    async removeActivity(id) {
      const outcome = await run(() =>
        client.from("saved_activities").delete().eq("user_id", userId).eq("activity_id", id),
      );
      return outcome.ok ? ok(null) : { ok: false, error: outcome.error };
    },

    async reflections() {
      const outcome = await run(() =>
        client.from("reflections").select().order("created_at", { ascending: false }),
      );
      if (!outcome.ok) return { ok: false, error: outcome.error };
      const rows = (outcome.data ?? []) as ReflectionRow[];
      return ok(
        rows.map((row) => ({
          id: row.id,
          body: row.body,
          activityId: row.activity_id,
          createdAt: row.created_at,
        })),
      );
    },

    async addReflection(body, activityId) {
      const outcome = await run(() =>
        client.from("reflections").insert({
          user_id: userId,
          body,
          activity_id: activityId ?? null,
        }),
      );
      return outcome.ok ? ok(null) : { ok: false, error: outcome.error };
    },

    async reviewNote() {
      const outcome = await run(() =>
        client.from("map_reviews").select().eq("student_id", userId).maybeSingle(),
      );
      if (!outcome.ok) return { ok: false, error: outcome.error };
      const row = outcome.data as ReviewRow | null;
      if (!row) return ok(null);
      return ok({ status: row.status, note: row.note });
    },

    async directory() {
      const outcome = await run(() => client.rpc("linkup_directory"));
      if (!outcome.ok) return { ok: false, error: outcome.error };
      return ok((outcome.data ?? []) as Record<string, unknown>[]);
    },

    async requests() {
      const [requestsOutcome, directoryOutcome] = await Promise.all([
        run(() => client.from("intro_requests").select()),
        run(() => client.rpc("linkup_directory")),
      ]);
      if (!requestsOutcome.ok) return { ok: false, error: requestsOutcome.error };
      const rows = (requestsOutcome.data ?? []) as IntroRequestRow[];
      const directory = directoryOutcome.ok
        ? ((directoryOutcome.data ?? []) as Array<{ user_id: string; display_name: string }>)
        : [];
      const names = new Map(directory.map((peer) => [peer.user_id, peer.display_name]));
      return ok(
        rows.map((row) => {
          const otherId = row.sender_id === userId ? row.recipient_id : row.sender_id;
          return {
            id: row.id,
            otherId,
            otherName: names.get(otherId) ?? "",
            topic: row.topic,
            message: row.message,
            status: row.status,
            direction: row.sender_id === userId ? "sent" : "received",
            createdAt: row.created_at,
          };
        }),
      );
    },

    async sendIntro(recipient, topic, message) {
      const outcome = await run(() =>
        client.rpc("send_intro_request", {
          p_recipient: recipient,
          p_topic: topic,
          p_message: message,
        }),
      );
      return outcome.ok ? ok(null) : { ok: false, error: outcome.error };
    },

    async answerIntro(id, accept) {
      const outcome = await run(() =>
        client.rpc("answer_intro_request", { p_id: id, p_accept: accept }),
      );
      return outcome.ok ? ok(null) : { ok: false, error: outcome.error };
    },

    async introContact(id) {
      const outcome = await run(() => client.rpc("intro_contact", { p_id: id }));
      if (!outcome.ok) return { ok: false, error: outcome.error };
      return ok(typeof outcome.data === "string" ? outcome.data : "");
    },

    async consumeQuota(kind) {
      const outcome = await run(() => client.rpc("consume_ai_quota", { p_kind: kind }));
      if (!outcome.ok) return { ok: false, error: outcome.error };
      return ok(typeof outcome.data === "number" ? outcome.data : 0);
    },

    async deleteAccount(confirmation) {
      const outcome = await run(() => client.rpc("delete_my_account", { confirmation }));
      return outcome.ok ? ok(null) : { ok: false, error: outcome.error };
    },

    async updateProfile(value) {
      const outcome = await run(() =>
        client.from("profiles").update(value).eq("id", userId),
      );
      return outcome.ok ? ok(null) : { ok: false, error: outcome.error };
    },

    async linkupProfile() {
      const outcome = await run(() =>
        client.from("linkup_profiles").select().eq("user_id", userId).maybeSingle(),
      );
      if (!outcome.ok) return { ok: false, error: outcome.error };
      const row = outcome.data as LinkupProfileRow | null;
      if (!row) return ok(null);
      return ok({
        lookingFor: row.looking_for,
        project: row.project,
        interests: row.interests,
        strengths: row.strengths,
        visible: row.visible,
      });
    },

    async saveLinkupProfile(value) {
      const outcome = await run(() =>
        client.from("linkup_profiles").upsert(
          {
            user_id: userId,
            looking_for: value.lookingFor,
            project: value.project,
            interests: value.interests,
            strengths: value.strengths,
            visible: value.visible,
          },
          { onConflict: "user_id" },
        ),
      );
      return outcome.ok ? ok(null) : { ok: false, error: outcome.error };
    },
  };
}
