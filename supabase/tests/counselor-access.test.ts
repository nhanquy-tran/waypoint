import { describe, expect, it } from "vitest";
import { attempt, createDb, createUser } from "./harness";

type Db = Parameters<typeof attempt>[0];

// Seeds a profile's campus directly; the harness's superuser stands in for the server/setup path.
async function setCampus(db: Db, userId: string, campus: string | null): Promise<void> {
  await db.query("update public.profiles set campus = $1 where id = $2", [campus, userId]);
}

// A stored map only needs to satisfy the database check: an object with a `themes` array.
async function addMap(db: Db, userId: string, source: "ai" | "rules" = "ai"): Promise<void> {
  const res = await attempt(
    db,
    { user: userId },
    "insert into public.career_maps (user_id, source, map) values ($1, $2, $3::jsonb)",
    [userId, source, JSON.stringify({ summary: "You like building things.", themes: ["coding"] })],
  );
  expect(res.ok).toBe(true);
}

// The catalogue is written by the service role; the superuser stands in for it here.
async function addActivity(db: Db, title: string): Promise<string> {
  const res = await db.query<{ id: string }>(
    "insert into public.activities (title, category) values ($1, 'technology') returning id",
    [title],
  );
  return res.rows[0].id;
}

async function saveActivity(db: Db, userId: string, activityId: string): Promise<void> {
  const res = await attempt(
    db,
    { user: userId },
    "insert into public.saved_activities (user_id, activity_id, status) values ($1, $2, 'saved')",
    [userId, activityId],
  );
  expect(res.ok).toBe(true);
}

describe("counselor access", () => {
  it("same campus and other campus", async () => {
    const db = await createDb();
    const hoa = await createUser(db, "Hoa", "counselor");
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");
    await setCampus(db, hoa.userId, "Times City");
    await setCampus(db, minh.userId, "Times City");
    await setCampus(db, lan.userId, "Ocean Park");
    await addMap(db, minh.userId);
    await addMap(db, lan.userId, "rules");
    const activityId = await addActivity(db, "Robotics club");
    await saveActivity(db, minh.userId, activityId);
    await saveActivity(db, lan.userId, activityId);

    // Hoa sees her own profile and Minh's, and nothing of Lan.
    const profiles = await attempt(db, { user: hoa.userId }, "select id from public.profiles");
    const profileIds = profiles.ok ? profiles.rows.map((r) => r.id as string).sort() : [];
    expect(profileIds).toEqual([hoa.userId, minh.userId].sort());

    // Minh's map and saved activity are visible; Lan's are not.
    const maps = await attempt(db, { user: hoa.userId }, "select user_id from public.career_maps");
    const mapUserIds = maps.ok ? maps.rows.map((r) => r.user_id as string).sort() : [];
    expect(mapUserIds).toEqual([minh.userId]);

    const saved = await attempt(db, { user: hoa.userId }, "select user_id from public.saved_activities");
    const savedUserIds = saved.ok ? saved.rows.map((r) => r.user_id as string).sort() : [];
    expect(savedUserIds).toEqual([minh.userId]);
  });

  it("counselor without a campus", async () => {
    const db = await createDb();
    const hoa = await createUser(db, "Hoa", "counselor");
    const minh = await createUser(db, "Minh");

    // A counselor with no campus fails closed: current_campus() is null...
    const campus = await attempt(db, { user: hoa.userId }, "select public.current_campus() as campus");
    expect(campus.ok && campus.rows).toEqual([{ campus: null }]);

    // ...so she sees only her own profile, not Minh's.
    const profiles = await attempt(db, { user: hoa.userId }, "select id from public.profiles");
    const profileIds = profiles.ok ? profiles.rows.map((r) => r.id as string).sort() : [];
    expect(profileIds).toEqual([hoa.userId]);
  });

  it("private tables and writes", async () => {
    const db = await createDb();
    const hoa = await createUser(db, "Hoa", "counselor");
    const minh = await createUser(db, "Minh");
    await setCampus(db, hoa.userId, "Times City");
    await setCampus(db, minh.userId, "Times City");

    // Minh's private rows: a reflection, quiz answers and one AI chat use.
    const reflection = await attempt(
      db,
      { user: minh.userId },
      "insert into public.reflections (user_id, body) values ($1, $2)",
      [minh.userId, "I learned about recursion."],
    );
    expect(reflection.ok).toBe(true);

    const quiz = await attempt(
      db,
      { user: minh.userId },
      "insert into public.quiz_responses (user_id, answers) values ($1, $2::jsonb)",
      [
        minh.userId,
        JSON.stringify({ interests: "a", strengths: "b", team: "c", style: "d", values: "e", goals: "f" }),
      ],
    );
    expect(quiz.ok).toBe(true);

    await db.query(
      "insert into public.ai_usage (user_id, day, kind, count) values ($1, date '2026-11-27', 'chat', 1)",
      [minh.userId],
    );

    // Hoa sees none of Minh's private rows.
    const reflections = await attempt(db, { user: hoa.userId }, "select id from public.reflections");
    expect(reflections.ok && reflections.rows).toEqual([]);

    const quizSelect = await attempt(db, { user: hoa.userId }, "select user_id from public.quiz_responses");
    expect(quizSelect.ok && quizSelect.rows).toEqual([]);

    const usage = await attempt(db, { user: hoa.userId }, "select user_id from public.ai_usage");
    expect(usage.ok && usage.rows).toEqual([]);

    // And she cannot change Minh's display name.
    const update = await attempt(
      db,
      { user: hoa.userId },
      "update public.profiles set display_name = 'Hacked' where id = $1",
      [minh.userId],
    );
    expect(update.ok).toBe(true);
    expect(update.affected).toBe(0);
  });

  it("student on the same campus", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");
    await setCampus(db, minh.userId, "Times City");
    await setCampus(db, lan.userId, "Times City");
    await addMap(db, minh.userId);
    await addMap(db, lan.userId, "rules");

    // Minh still sees only his own profile and map, even though Lan shares his campus.
    const profiles = await attempt(db, { user: minh.userId }, "select id from public.profiles");
    const profileIds = profiles.ok ? profiles.rows.map((r) => r.id as string).sort() : [];
    expect(profileIds).toEqual([minh.userId]);

    const maps = await attempt(db, { user: minh.userId }, "select user_id from public.career_maps");
    const mapUserIds = maps.ok ? maps.rows.map((r) => r.user_id as string).sort() : [];
    expect(mapUserIds).toEqual([minh.userId]);
  });

  it("staff cannot move their own campus", async () => {
    const db = await createDb();
    const hoa = await createUser(db, "Hoa", "counselor");
    const minh = await createUser(db, "Minh");
    await setCampus(db, hoa.userId, "Times City");

    const move = await attempt(db, { user: hoa.userId }, "update public.profiles set campus = 'Ocean Park' where id = $1", [hoa.userId]);
    expect(move.ok).toBe(false);
    if (!move.ok) expect(move.code).toBe("42501");

    const student = await attempt(db, { user: minh.userId }, "update public.profiles set campus = 'Ocean Park' where id = $1", [minh.userId]);
    expect(student.ok).toBe(true);

    const server = await attempt(db, "service", "update public.profiles set campus = 'Ocean Park' where id = $1", [hoa.userId]);
    expect(server.ok).toBe(true);
  });
});
