import { describe, expect, it } from "vitest";
import { attempt, createDb, createUser } from "./harness";

type Db = Parameters<typeof attempt>[0];
const setCampus = (db: Db, id: string, campus: string, grade?: number) =>
  db.query("update public.profiles set campus = $1, grade = $2 where id = $3", [campus, grade ?? null, id]);

describe("counselor students", () => {
  it("one row per student of the campus with latest themes and counts", async () => {
    const db = await createDb();
    const hoa = await createUser(db, "Hoa", "counselor");
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");
    const vy = await createUser(db, "Vy");
    await setCampus(db, hoa.userId, "Times City");
    await setCampus(db, minh.userId, "Times City", 10);
    await setCampus(db, lan.userId, "Times City", 11);
    await setCampus(db, vy.userId, "Ocean Park", 10);
    await db.query("insert into public.career_maps (user_id, source, map, created_at) values ($1, 'rules', $2::jsonb, now() - interval '1 day')", [minh.userId, JSON.stringify({ themes: [{ id: "healthcare" }] })]);
    await db.query("insert into public.career_maps (user_id, source, map) values ($1, 'ai', $2::jsonb)", [minh.userId, JSON.stringify({ themes: [{ id: "technology" }, { id: "business" }] })]);
    const act = await db.query<{ id: string }>("insert into public.activities (title, category) values ('Club', 'technology') returning id");
    await db.query("insert into public.saved_activities (user_id, activity_id, status) values ($1, $2, 'completed')", [minh.userId, act.rows[0].id]);
    await db.query("insert into public.map_reviews (student_id, counselor_id, status) values ($1, $2, 'needs_discussion')", [minh.userId, hoa.userId]);

    const res = await attempt(db, { user: hoa.userId }, "select display_name, themes, has_map, review, saved, completed from public.counselor_students()");
    expect(res.ok && res.rows).toEqual([
      { display_name: "Lan", themes: [], has_map: false, review: null, saved: 0, completed: 0 },
      { display_name: "Minh", themes: ["technology", "business"], has_map: true, review: "needs_discussion", saved: 1, completed: 1 },
    ]);

    const grade10 = await attempt(db, { user: hoa.userId }, "select display_name from public.counselor_students(10::smallint)");
    expect(grade10.ok && grade10.rows).toEqual([{ display_name: "Minh" }]);
  });

  it("refuses students, counselors without a campus and anonymous callers", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");
    const an = await createUser(db, "An", "counselor");
    for (const as of [{ user: minh.userId }, { user: an.userId }, "anon" as const]) {
      const res = await attempt(db, as, "select * from public.counselor_students()");
      expect(res.ok).toBe(false);
      if (!res.ok) expect(res.code).toBe("42501");
    }
  });
});
