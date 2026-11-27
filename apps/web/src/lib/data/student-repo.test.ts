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
        intro_requests: { count: 1 },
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
});
