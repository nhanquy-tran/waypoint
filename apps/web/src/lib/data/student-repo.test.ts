import { describe, expect, it } from "vitest";
import type { CareerMap, QuizAnswers } from "@waypoint/shared";
import { fakeSupabase } from "./fake-supabase";
import { createStudentRepo } from "./student-repo";

const userId = "u1";

const answers: QuizAnswers = {
  interests: ["coding"],
  interestNotes: {},
  strengths: ["analysis"],
  team: "build",
  style: "planner",
  values: ["learning"],
  goals: ["tech-career"],
};

const map: CareerMap = {
  summary: "You enjoy building and solving problems.",
  themes: [
    {
      rank: 1,
      id: "technology",
      title: "Technology & Software",
      why: "You enjoy coding and maths.",
      subjects: ["Computer Science", "Maths"],
      technicalSkills: ["Writing code"],
      softSkills: ["Problem solving"],
      axes: ["Technical"],
    },
    {
      rank: 2,
      id: "science",
      title: "Science & Engineering",
      why: "You enjoy experiments.",
      subjects: ["Physics"],
      technicalSkills: ["Designing experiments"],
      softSkills: ["Attention to detail"],
      axes: ["Analytical"],
    },
    {
      rank: 3,
      id: "arts",
      title: "Arts & Creative Work",
      why: "You like design.",
      subjects: ["Art"],
      technicalSkills: ["Drawing"],
      softSkills: ["Imagination"],
      axes: ["Creative"],
    },
  ],
};

describe("studentRepo", () => {
  it("profile and saved statuses", async () => {
    const client = fakeSupabase({
      tables: {
        profiles: {
          rows: [
            {
              id: userId,
              email: "minh@example.com",
              display_name: "Minh",
              campus: "Hanoi",
              grade: 10,
              language: "vi",
              role: "student",
            },
          ],
        },
        saved_activities: {
          rows: [
            { activity_id: "a1", status: "completed" },
            { activity_id: "a2", status: "saved" },
          ],
        },
      },
    });

    const repo = createStudentRepo(client, userId);

    const profile = await repo.profile();
    expect(profile.ok).toBe(true);
    if (profile.ok) {
      expect(profile.value.displayName).toBe("Minh");
      expect(profile.value.grade).toBe(10);
    }

    const saved = await repo.saved();
    expect(saved).toEqual({ ok: true, value: { a1: "completed", a2: "saved" } });
  });

  it("counts and newest reflections", async () => {
    const client = fakeSupabase({
      tables: {
        quiz_responses: { count: 1 },
        career_maps: { count: 2 },
        saved_activities: { count: 3, when: [{ eq: { status: "completed" }, count: 1 }] },
        reflections: {
          count: 4,
          rows: [
            { id: "r2", body: "Second", activity_id: null, created_at: "2026-11-27T03:00:00Z" },
            { id: "r1", body: "First", activity_id: null, created_at: "2026-11-26T03:00:00Z" },
          ],
        },
        intro_requests: { count: 3, when: [{ eq: { status: "accepted" }, count: 1 }] },
      },
    });

    const repo = createStudentRepo(client, userId);

    const counts = await repo.counts();
    expect(counts).toEqual({
      ok: true,
      value: {
        quizzes: 1,
        mapsViewed: 2,
        saved: 3,
        completed: 1,
        reflections: 4,
        connections: 1,
      },
    });

    const reflections = await repo.reflections();
    expect(reflections.ok).toBe(true);
    if (reflections.ok) {
      expect(reflections.value.map((r) => r.body)).toEqual(["Second", "First"]);
    }

    const order = client.calls.find(
      (call) => call.type === "from" && call.table === "reflections" && call.method === "order",
    );
    expect(order?.args).toEqual(["created_at", { ascending: false }]);
  });

  it("recorded calls", async () => {
    const client = fakeSupabase({});

    const repo = createStudentRepo(client, userId);

    await repo.saveQuizAnswers(answers);
    await repo.saveMap("rules", map);
    await repo.consumeQuota("chat");
    await repo.deleteAccount("DELETE");

    const upsert = client.calls.find(
      (call) => call.type === "from" && call.table === "quiz_responses" && call.method === "upsert",
    );
    expect(upsert?.args[1]).toEqual({ onConflict: "user_id" });

    const insert = client.calls.find(
      (call) => call.type === "from" && call.table === "career_maps" && call.method === "insert",
    );
    expect(insert?.args).toEqual([expect.objectContaining({ source: "rules" })]);

    const consume = client.calls.find(
      (call) => call.type === "rpc" && call.name === "consume_ai_quota",
    );
    expect(consume?.args).toEqual([{ p_kind: "chat" }]);

    const deleteCall = client.calls.find(
      (call) => call.type === "rpc" && call.name === "delete_my_account",
    );
    expect(deleteCall?.args).toEqual([{ confirmation: "DELETE" }]);
  });

  it("error mapping", async () => {
    const client = fakeSupabase({
      tables: {
        saved_activities: { error: { code: "23505", message: "duplicate key" } },
        profiles: { throws: true },
      },
      rpcs: {
        consume_ai_quota: { error: { code: "P0001", message: "ai_quota_exceeded" } },
        send_intro_request: { error: { code: "42501", message: "forbidden" } },
      },
    });

    const repo = createStudentRepo(client, userId);

    expect(await repo.saveActivity("a1")).toEqual({ ok: false, error: "duplicate" });
    expect(await repo.consumeQuota("chat")).toEqual({ ok: false, error: "quota" });
    expect(await repo.sendIntro("r2", "topic", "hello")).toEqual({ ok: false, error: "forbidden" });
    expect(await repo.profile()).toEqual({ ok: false, error: "unavailable" });
  });

  it("quiz answers, latest map and review note", async () => {
    const createdAt = "2026-11-27T00:00:00Z";
    const client = fakeSupabase({
      tables: {
        quiz_responses: { rows: [{ answers }] },
        map_reviews: { rows: [{ status: "reviewed", note: "Looks good" }] },
      },
      rpcs: {
        latest_career_map: { data: [{ source: "ai", map, created_at: createdAt }] },
      },
    });

    const repo = createStudentRepo(client, userId);

    expect(await repo.quizAnswers()).toEqual({ ok: true, value: answers });
    expect(await repo.latestMap()).toEqual({
      ok: true,
      value: { source: "ai", map, createdAt },
    });
    expect(await repo.reviewNote()).toEqual({
      ok: true,
      value: { status: "reviewed", note: "Looks good" },
    });
  });

  it("latest map accepts a single row object", async () => {
    const createdAt = "2026-11-27T00:00:00Z";
    const client = fakeSupabase({
      rpcs: { latest_career_map: { data: { source: "rules", map, created_at: createdAt } } },
    });
    const repo = createStudentRepo(client, userId);
    expect(await repo.latestMap()).toEqual({
      ok: true,
      value: { source: "rules", map, createdAt },
    });
  });

  it("empty results map to null", async () => {
    const client = fakeSupabase({
      tables: {
        quiz_responses: { rows: [] },
        map_reviews: { rows: [] },
      },
      rpcs: { latest_career_map: { data: null } },
    });
    const repo = createStudentRepo(client, userId);
    expect(await repo.quizAnswers()).toEqual({ ok: true, value: null });
    expect(await repo.latestMap()).toEqual({ ok: true, value: null });
    expect(await repo.reviewNote()).toEqual({ ok: true, value: null });
  });

  it("counts default to zero when the client has no counts", async () => {
    const client = fakeSupabase({});
    const repo = createStudentRepo(client, userId);
    expect(await repo.counts()).toEqual({
      ok: true,
      value: { quizzes: 0, mapsViewed: 0, saved: 0, completed: 0, reflections: 0, connections: 0 },
    });
  });

  it("activities and activity mutations", async () => {
    const client = fakeSupabase({
      tables: {
        activities: {
          rows: [
            {
              id: "a1",
              title: "Robotics club",
              summary: "Build a robot",
              category: "STEM",
              commitment: "2h/week",
              skills: ["coding"],
              is_example: false,
              organisation_id: "org1",
            },
            {
              id: "a2",
              title: "Reading circle",
              summary: "Read together",
              category: "Humanities",
              commitment: "1h/week",
              skills: [],
              is_example: true,
              organisation_id: null,
            },
          ],
        },
      },
    });
    const repo = createStudentRepo(client, userId);

    expect(await repo.activities()).toEqual({
      ok: true,
      value: [
        {
          id: "a1",
          title: "Robotics club",
          summary: "Build a robot",
          category: "STEM",
          commitment: "2h/week",
          skills: ["coding"],
          isExample: false,
          organisationId: "org1",
        },
        {
          id: "a2",
          title: "Reading circle",
          summary: "Read together",
          category: "Humanities",
          commitment: "1h/week",
          skills: [],
          isExample: true,
          organisationId: null,
        },
      ],
    });

    expect(await repo.saveActivity("a1")).toEqual({ ok: true, value: null });
    expect(await repo.setActivityStatus("a1", "completed")).toEqual({ ok: true, value: null });
    expect(await repo.removeActivity("a1")).toEqual({ ok: true, value: null });

    const update = client.calls.find(
      (c) => c.type === "from" && c.table === "saved_activities" && c.method === "update",
    );
    expect(update?.args[0]).toEqual(expect.objectContaining({ status: "completed" }));

    const eqs = client.calls
      .filter((c) => c.type === "from" && c.table === "saved_activities" && c.method === "eq")
      .map((c) => c.args);
    expect(eqs).toContainEqual(["user_id", userId]);
    expect(eqs).toContainEqual(["activity_id", "a1"]);
  });

  it("reflection writes", async () => {
    const client = fakeSupabase({});
    const repo = createStudentRepo(client, userId);

    expect(await repo.addReflection("Today I learned", "a1")).toEqual({ ok: true, value: null });
    expect(await repo.addReflection("No activity")).toEqual({ ok: true, value: null });

    const inserts = client.calls.filter(
      (c) => c.type === "from" && c.table === "reflections" && c.method === "insert",
    );
    expect(inserts).toHaveLength(2);
    expect(inserts[0]?.args[0]).toEqual({
      user_id: userId,
      body: "Today I learned",
      activity_id: "a1",
    });
    expect(inserts[1]?.args[0]).toEqual({
      user_id: userId,
      body: "No activity",
      activity_id: null,
    });
  });

  it("directory and requests", async () => {
    const client = fakeSupabase({
      tables: {
        intro_requests: {
          rows: [
            {
              id: "r1",
              sender_id: "u2",
              recipient_id: userId,
              topic: "Maths",
              message: "Hi",
              status: "pending",
              created_at: "2026-11-27T00:00:00Z",
            },
            {
              id: "r2",
              sender_id: userId,
              recipient_id: "u3",
              topic: "Coding",
              message: "Hello",
              status: "accepted",
              created_at: "2026-11-26T00:00:00Z",
            },
          ],
        },
      },
      rpcs: {
        linkup_directory: {
          data: [
            { user_id: "u2", display_name: "An" },
            { user_id: "u3", display_name: "Binh" },
          ],
        },
      },
    });
    const repo = createStudentRepo(client, userId);

    expect(await repo.directory()).toEqual({
      ok: true,
      value: [
        { user_id: "u2", display_name: "An" },
        { user_id: "u3", display_name: "Binh" },
      ],
    });

    expect(await repo.requests()).toEqual({
      ok: true,
      value: [
        {
          id: "r1",
          otherId: "u2",
          otherName: "An",
          topic: "Maths",
          message: "Hi",
          status: "pending",
          direction: "received",
          createdAt: "2026-11-27T00:00:00Z",
        },
        {
          id: "r2",
          otherId: "u3",
          otherName: "Binh",
          topic: "Coding",
          message: "Hello",
          status: "accepted",
          direction: "sent",
          createdAt: "2026-11-26T00:00:00Z",
        },
      ],
    });
  });

  it("requests fall back to empty names when the directory fails", async () => {
    const client = fakeSupabase({
      tables: {
        intro_requests: {
          rows: [
            {
              id: "r1",
              sender_id: "u2",
              recipient_id: userId,
              topic: "Maths",
              message: "Hi",
              status: "pending",
              created_at: "2026-11-27T00:00:00Z",
            },
          ],
        },
      },
      rpcs: { linkup_directory: { error: { code: "42501", message: "forbidden" } } },
    });
    const repo = createStudentRepo(client, userId);

    const requests = await repo.requests();
    expect(requests.ok).toBe(true);
    if (requests.ok) {
      expect(requests.value[0]?.otherName).toBe("");
      expect(requests.value[0]?.direction).toBe("received");
    }
  });

  it("intro rpcs and contact", async () => {
    const client = fakeSupabase({
      rpcs: { intro_contact: { data: "minh@example.com" } },
    });
    const repo = createStudentRepo(client, userId);

    expect(await repo.sendIntro("u2", "topic", "hello")).toEqual({ ok: true, value: null });
    expect(await repo.answerIntro("r1", true)).toEqual({ ok: true, value: null });
    expect(await repo.introContact("r1")).toEqual({ ok: true, value: "minh@example.com" });

    const send = client.calls.find((c) => c.type === "rpc" && c.name === "send_intro_request");
    expect(send?.args).toEqual([{ p_recipient: "u2", p_topic: "topic", p_message: "hello" }]);
    const answer = client.calls.find((c) => c.type === "rpc" && c.name === "answer_intro_request");
    expect(answer?.args).toEqual([{ p_id: "r1", p_accept: true }]);
    const contact = client.calls.find((c) => c.type === "rpc" && c.name === "intro_contact");
    expect(contact?.args).toEqual([{ p_id: "r1" }]);
  });

  it("update profile and consume quota", async () => {
    const client = fakeSupabase({
      rpcs: { consume_ai_quota: { data: 3 } },
    });
    const repo = createStudentRepo(client, userId);

    expect(await repo.updateProfile({ display_name: "Minh" })).toEqual({ ok: true, value: null });
    expect(await repo.consumeQuota("map")).toEqual({ ok: true, value: 3 });

    const update = client.calls.find(
      (c) => c.type === "from" && c.table === "profiles" && c.method === "update",
    );
    expect(update?.args[0]).toEqual({ display_name: "Minh" });
    const eq = client.calls.find((c) => c.type === "from" && c.table === "profiles" && c.method === "eq");
    expect(eq?.args).toEqual(["id", userId]);
  });

  it("not found, fallback and remaining errors", async () => {
    const client = fakeSupabase({
      tables: {
        profiles: { rows: [] },
        quiz_responses: { error: { code: "42501", message: "forbidden" } },
        career_maps: { error: { code: "42P01", message: "no table" } },
        activities: { error: { code: "P0002", message: "unknown" } },
        reflections: { error: { code: "23505", message: "duplicate key" } },
        saved_activities: { error: { code: "42501", message: "forbidden" } },
        intro_requests: { error: { code: "42501", message: "forbidden" } },
      },
      rpcs: {
        latest_career_map: { error: { code: "42501", message: "forbidden" } },
        linkup_directory: { error: { code: "42501", message: "forbidden" } },
        answer_intro_request: { error: { code: "42501", message: "forbidden" } },
        delete_my_account: { throws: true },
        intro_contact: { data: { not: "a string" } },
      },
    });
    const repo = createStudentRepo(client, userId);

    expect(await repo.profile()).toEqual({ ok: false, error: "not_found" });
    expect(await repo.counts()).toEqual({ ok: false, error: "forbidden" });
    expect(await repo.quizAnswers()).toEqual({ ok: false, error: "forbidden" });
    expect(await repo.saveQuizAnswers(answers)).toEqual({ ok: false, error: "forbidden" });
    expect(await repo.latestMap()).toEqual({ ok: false, error: "forbidden" });
    expect(await repo.saveMap("ai", map)).toEqual({ ok: false, error: "unavailable" });
    expect(await repo.activities()).toEqual({ ok: false, error: "unavailable" });
    expect(await repo.saved()).toEqual({ ok: false, error: "forbidden" });
    expect(await repo.reflections()).toEqual({ ok: false, error: "duplicate" });
    expect(await repo.addReflection("body")).toEqual({ ok: false, error: "duplicate" });
    expect(await repo.saveActivity("a1")).toEqual({ ok: false, error: "forbidden" });
    expect(await repo.setActivityStatus("a1", "saved")).toEqual({ ok: false, error: "forbidden" });
    expect(await repo.removeActivity("a1")).toEqual({ ok: false, error: "forbidden" });
    expect(await repo.directory()).toEqual({ ok: false, error: "forbidden" });
    expect(await repo.requests()).toEqual({ ok: false, error: "forbidden" });
    expect(await repo.answerIntro("r1", true)).toEqual({ ok: false, error: "forbidden" });
    expect(await repo.deleteAccount("DELETE")).toEqual({ ok: false, error: "unavailable" });
    expect(await repo.introContact("r1")).toEqual({ ok: true, value: "" });
    // Gate arbitration (#120): profile() now filters by id like updateProfile(), so the refused update gets its own fake.
    const refusing = createStudentRepo(fakeSupabase({ tables: { profiles: { error: { code: "42501", message: "forbidden" } } } }), userId);
    expect(await refusing.updateProfile({})).toEqual({ ok: false, error: "forbidden" });
  });
});

describe("fakeSupabase", () => {
  it("single, upsert without options and order without options", async () => {
    const client = fakeSupabase({
      tables: {
        profiles: { rows: [{ id: "u1", name: "Minh" }] },
      },
    });

    const single = await client.from("profiles").select().single();
    expect(single.data).toEqual({ id: "u1", name: "Minh" });

    await client.from("profiles").upsert({ id: "u1" });
    const upsert = client.calls.find((c) => c.type === "from" && c.method === "upsert");
    expect(upsert?.args).toEqual([{ id: "u1" }]);

    await client.from("profiles").order("created_at");
    const order = client.calls.find((c) => c.type === "from" && c.method === "order");
    expect(order?.args).toEqual(["created_at"]);
  });

  it("rpc throws", async () => {
    const client = fakeSupabase({ rpcs: { boom: { throws: true } } });
    await expect(client.rpc("boom")).rejects.toThrow("fake boom threw");
  });
});
