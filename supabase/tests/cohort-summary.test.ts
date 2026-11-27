import { describe, expect, it } from "vitest";
import { attempt, createDb, createUser } from "./harness";

type Db = Parameters<typeof attempt>[0];

type Summary = {
  students: number;
  withMap: number;
  unreviewed: number;
  needsDiscussion: number;
  topThemes: { id: string; count: number }[];
  topInterests: { id: string; count: number }[];
};

// Seeds a profile's campus and grade directly; the superuser stands in for the server/setup path.
async function setCampus(db: Db, userId: string, campus: string | null): Promise<void> {
  await db.query("update public.profiles set campus = $1 where id = $2", [campus, userId]);
}

async function setGrade(db: Db, userId: string, grade: number): Promise<void> {
  await db.query("update public.profiles set grade = $1 where id = $2", [grade, userId]);
}

// The summary reads `map -> 'themes' -> i ->> 'id'`, so themes are stored as objects with an id.
function mapJson(themeIds: string[]): string {
  return JSON.stringify({ summary: "You like building things.", themes: themeIds.map((id) => ({ id })) });
}

// Maps are history; a distinct created_at makes "latest map" deterministic (the id tie-break is a random UUID).
async function addMap(db: Db, userId: string, themeIds: string[], createdAt: string): Promise<void> {
  await db.query(
    "insert into public.career_maps (user_id, source, map, created_at) values ($1, 'ai', $2::jsonb, $3::timestamptz)",
    [userId, mapJson(themeIds), createdAt],
  );
}

function answers(interestIds: string[]): string {
  return JSON.stringify({
    interests: interestIds,
    strengths: ["focus"],
    team: "solo",
    style: "hands-on",
    values: ["curiosity"],
    goals: ["explore"],
  });
}

async function addQuiz(db: Db, userId: string, interestIds: string[]): Promise<void> {
  const res = await attempt(
    db,
    { user: userId },
    "insert into public.quiz_responses (user_id, answers) values ($1, $2::jsonb)",
    [userId, answers(interestIds)],
  );
  expect(res.ok).toBe(true);
}

async function addReview(db: Db, counselorId: string, studentId: string, status: string): Promise<void> {
  const res = await attempt(
    db,
    { user: counselorId },
    "insert into public.map_reviews (student_id, counselor_id, status, note) values ($1, $2, $3, '')",
    [studentId, counselorId, status],
  );
  expect(res.ok).toBe(true);
}

function callSummary(db: Db, as: { user: string } | "anon", grade?: number) {
  const sql =
    grade === undefined
      ? "select public.counselor_cohort_summary() as summary"
      : `select public.counselor_cohort_summary(${grade}::smallint) as summary`;
  return attempt(db, as, sql);
}

describe("cohort summary", () => {
  it("a small campus", async () => {
    const db = await createDb();
    const hoa = await createUser(db, "Hoa", "counselor");
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");
    const tuan = await createUser(db, "Tuan");
    const vy = await createUser(db, "Vy");

    await setCampus(db, hoa.userId, "Times City");
    await setCampus(db, minh.userId, "Times City");
    await setCampus(db, lan.userId, "Times City");
    await setCampus(db, tuan.userId, "Times City");
    await setCampus(db, vy.userId, "Ocean Park");

    await setGrade(db, minh.userId, 10);
    await setGrade(db, lan.userId, 11);
    await setGrade(db, tuan.userId, 10);

    // Minh: latest map, quiz interests and a review needing discussion.
    await addMap(db, minh.userId, ["technology", "stem-engineering", "business"], "2026-02-01T00:00:00Z");
    await addQuiz(db, minh.userId, ["coding", "maths"]);
    await addReview(db, hoa.userId, minh.userId, "needs_discussion");

    // Lan: a map and quiz interests, but no review.
    await addMap(db, lan.userId, ["technology", "arts-creative", "business"], "2026-02-01T00:00:00Z");
    await addQuiz(db, lan.userId, ["coding", "design"]);

    // Tuan has no map or quiz. Vy has a map but is on another campus, so she is excluded.
    await addMap(db, vy.userId, ["business"], "2026-02-01T00:00:00Z");

    const res = await callSummary(db, { user: hoa.userId });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    const summary = res.rows[0].summary as Summary;

    // Cohort: Minh, Lan, Tuan (Vy is on Ocean Park). Two have maps; only Lan's is unreviewed.
    expect(summary.students).toBe(3);
    expect(summary.withMap).toBe(2);
    expect(summary.unreviewed).toBe(1);
    expect(summary.needsDiscussion).toBe(1);

    // Theme counts: business 2, technology 2, arts-creative 1, stem-engineering 1 (count desc, id asc).
    expect(summary.topThemes).toEqual([
      { id: "business", count: 2 },
      { id: "technology", count: 2 },
      { id: "arts-creative", count: 1 },
      { id: "stem-engineering", count: 1 },
    ]);

    // Interest counts: coding 2, then design 1 and maths 1 by id.
    expect(summary.topInterests).toEqual([
      { id: "coding", count: 2 },
      { id: "design", count: 1 },
      { id: "maths", count: 1 },
    ]);
  });

  it("grade filter and older maps", async () => {
    const db = await createDb();
    const hoa = await createUser(db, "Hoa", "counselor");
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");
    const tuan = await createUser(db, "Tuan");
    const vy = await createUser(db, "Vy");

    await setCampus(db, hoa.userId, "Times City");
    await setCampus(db, minh.userId, "Times City");
    await setCampus(db, lan.userId, "Times City");
    await setCampus(db, tuan.userId, "Times City");
    await setCampus(db, vy.userId, "Ocean Park");

    await setGrade(db, minh.userId, 10);
    await setGrade(db, lan.userId, 11);
    await setGrade(db, tuan.userId, 10);

    // Minh's older map has theme healthcare; only his latest map counts.
    await addMap(db, minh.userId, ["healthcare"], "2026-01-01T00:00:00Z");
    await addMap(db, minh.userId, ["technology", "stem-engineering", "business"], "2026-02-01T00:00:00Z");
    await addQuiz(db, minh.userId, ["coding", "maths"]);
    await addReview(db, hoa.userId, minh.userId, "needs_discussion");

    await addMap(db, lan.userId, ["technology", "arts-creative", "business"], "2026-02-01T00:00:00Z");
    await addQuiz(db, lan.userId, ["coding", "design"]);
    await addMap(db, vy.userId, ["business"], "2026-02-01T00:00:00Z");

    const res = await callSummary(db, { user: hoa.userId }, 10);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    const summary = res.rows[0].summary as Summary;

    // Grade 10 students are Minh and Tuan; only Minh has a map.
    expect(summary.students).toBe(2);
    expect(summary.withMap).toBe(1);

    // Only Minh's latest map themes remain, once each, ordered by id (count 1, id asc).
    expect(summary.topThemes).toEqual([
      { id: "business", count: 1 },
      { id: "stem-engineering", count: 1 },
      { id: "technology", count: 1 },
    ]);
    expect(summary.topThemes.some((t) => t.id === "healthcare")).toBe(false);
  });

  it("refused callers", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");
    const an = await createUser(db, "An", "counselor");

    // A student is not a counselor.
    const student = await callSummary(db, { user: minh.userId });
    expect(student.ok).toBe(false);
    if (!student.ok) expect(student.code).toBe("42501");

    // A counselor without a campus fails closed.
    const noCampus = await callSummary(db, { user: an.userId });
    expect(noCampus.ok).toBe(false);
    if (!noCampus.ok) expect(noCampus.code).toBe("42501");

    // A signed-out caller has no execute grant.
    const anon = await callSummary(db, "anon");
    expect(anon.ok).toBe(false);
    if (!anon.ok) expect(anon.code).toBe("42501");
  });
});
