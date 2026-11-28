import { describe, expect, it } from "vitest";
import { attempt, createDb, createUser } from "./harness";

// Supabase's upsert sends INSERT ... ON CONFLICT ... DO UPDATE SET <every column in the payload>, including the
// conflict key, so the key column needs an update grant. Row-level security still pins rows to their owner.
describe("upserts the way supabase-js sends them", () => {
  it("a student saves and retakes quiz answers", async () => {
    const db = await createDb();
    const { userId } = await createUser(db, "Minh");
    const sql = `insert into public.quiz_responses (user_id, answers) values ($1, $2::jsonb)
      on conflict (user_id) do update set user_id = excluded.user_id, answers = excluded.answers`;
    const answers = (interest: string) =>
      JSON.stringify({ interests: [interest], strengths: ["analysis"], team: "build", style: "planner", values: ["learning"], goals: ["tech-career"] });
    expect((await attempt(db, { user: userId }, sql, [userId, answers("coding")])).ok).toBe(true);
    const retake = await attempt(db, { user: userId }, sql, [userId, answers("music")]);
    expect(retake.ok).toBe(true);
  });

  it("a student saves their LinkUp profile twice", async () => {
    const db = await createDb();
    const { userId } = await createUser(db, "Minh");
    const sql = `insert into public.linkup_profiles (user_id, looking_for) values ($1, $2)
      on conflict (user_id) do update set user_id = excluded.user_id, looking_for = excluded.looking_for`;
    expect((await attempt(db, { user: userId }, sql, [userId, "A designer"])).ok).toBe(true);
    expect((await attempt(db, { user: userId }, sql, [userId, "A coder"])).ok).toBe(true);
  });

  it("a counselor reviews a student twice", async () => {
    const db = await createDb();
    const hoa = await createUser(db, "Hoa", "counselor");
    const minh = await createUser(db, "Minh");
    await db.query("update public.profiles set campus = 'Times City' where id in ($1, $2)", [hoa.userId, minh.userId]);
    const sql = `insert into public.map_reviews (student_id, counselor_id, status, note) values ($1, $2, $3, '')
      on conflict (student_id) do update set student_id = excluded.student_id, counselor_id = excluded.counselor_id,
      status = excluded.status, note = excluded.note`;
    expect((await attempt(db, { user: hoa.userId }, sql, [minh.userId, hoa.userId, "needs_discussion"])).ok).toBe(true);
    expect((await attempt(db, { user: hoa.userId }, sql, [minh.userId, hoa.userId, "reviewed"])).ok).toBe(true);
  });

  it("a student still cannot write another student's answers", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");
    const sql = `insert into public.quiz_responses (user_id, answers) values ($1, $2::jsonb)
      on conflict (user_id) do update set user_id = excluded.user_id, answers = excluded.answers`;
    const res = await attempt(db, { user: minh.userId }, sql, [lan.userId, JSON.stringify({ interests: [], strengths: [], team: "", style: "", values: [], goals: [] })]);
    expect(res.ok).toBe(false);
  });
});
