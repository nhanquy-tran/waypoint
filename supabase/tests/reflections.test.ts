import { describe, expect, it } from "vitest";
import { attempt, createDb, createUser } from "./harness";

type Db = Parameters<typeof attempt>[0];

// The catalogue is written by the service role only; students read it.
async function addActivity(db: Db, title: string): Promise<string> {
  const res = await attempt(
    db,
    "service",
    "insert into public.activities (title, category) values ($1, $2) returning id",
    [title, "arts"],
  );
  expect(res.ok).toBe(true);
  return res.ok ? (res.rows[0] as { id: string }).id : "";
}

describe("reflections", () => {
  it("write two, newest first", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");

    const first = await attempt(
      db,
      { user: minh.userId },
      "insert into public.reflections (user_id, body) values ($1, $2)",
      [minh.userId, "First note"],
    );
    expect(first.ok).toBe(true);

    const second = await attempt(
      db,
      { user: minh.userId },
      "insert into public.reflections (user_id, body) values ($1, $2)",
      [minh.userId, "Second note"],
    );
    expect(second.ok).toBe(true);

    // Newest first: the second insert has a later created_at (or, on a tie, the later id).
    const list = await attempt(
      db,
      { user: minh.userId },
      "select body from public.reflections order by created_at desc, id desc",
    );
    expect(list.ok && list.rows).toEqual([{ body: "Second note" }, { body: "First note" }]);
  });

  it("empty and too long", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");

    // Three spaces trim to '' (length 0), outside the 1..2000 trimmed-length check.
    const blank = await attempt(
      db,
      { user: minh.userId },
      "insert into public.reflections (user_id, body) values ($1, $2)",
      [minh.userId, "   "],
    );
    expect(blank.ok).toBe(false);
    if (!blank.ok) expect(blank.code).toBe("23514");

    // 2001 characters exceed the 2000-character limit.
    const tooLong = await attempt(
      db,
      { user: minh.userId },
      "insert into public.reflections (user_id, body) values ($1, $2)",
      [minh.userId, "a".repeat(2001)],
    );
    expect(tooLong.ok).toBe(false);
    if (!tooLong.ok) expect(tooLong.code).toBe("23514");
  });

  it("linking", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");

    const savedActivity = await addActivity(db, "Debate club");
    const otherActivity = await addActivity(db, "Art club");

    const saved = await attempt(
      db,
      { user: minh.userId },
      "insert into public.saved_activities (user_id, activity_id) values ($1, $2)",
      [minh.userId, savedActivity],
    );
    expect(saved.ok).toBe(true);

    // Linking to Minh's own saved activity succeeds.
    const linked = await attempt(
      db,
      { user: minh.userId },
      "insert into public.reflections (user_id, body, activity_id) values ($1, $2, $3)",
      [minh.userId, "I liked it", savedActivity],
    );
    expect(linked.ok).toBe(true);

    // Linking to an activity Minh did not save fails the composite foreign key.
    const other = await attempt(
      db,
      { user: minh.userId },
      "insert into public.reflections (user_id, body, activity_id) values ($1, $2, $3)",
      [minh.userId, "Not mine", otherActivity],
    );
    expect(other.ok).toBe(false);
    if (!other.ok) expect(other.code).toBe("23503");
  });

  it("unsaving keeps the reflection", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");

    const activityId = await addActivity(db, "Debate club");

    const saved = await attempt(
      db,
      { user: minh.userId },
      "insert into public.saved_activities (user_id, activity_id) values ($1, $2)",
      [minh.userId, activityId],
    );
    expect(saved.ok).toBe(true);

    const written = await attempt(
      db,
      { user: minh.userId },
      "insert into public.reflections (user_id, body, activity_id) values ($1, $2, $3) returning id",
      [minh.userId, "What I learned", activityId],
    );
    expect(written.ok).toBe(true);
    const reflectionId = written.ok ? (written.rows[0] as { id: string }).id : "";

    const unsave = await attempt(
      db,
      { user: minh.userId },
      "delete from public.saved_activities where user_id = $1 and activity_id = $2",
      [minh.userId, activityId],
    );
    expect(unsave.ok).toBe(true);

    // The reflection survives with the link cleared (on delete set null).
    const row = await attempt(
      db,
      { user: minh.userId },
      "select body, activity_id from public.reflections where id = $1",
      [reflectionId],
    );
    expect(row.ok && row.rows).toEqual([{ body: "What I learned", activity_id: null }]);
  });

  it("another student and an anonymous caller", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");

    const written = await attempt(
      db,
      { user: minh.userId },
      "insert into public.reflections (user_id, body) values ($1, $2)",
      [minh.userId, "Private note"],
    );
    expect(written.ok).toBe(true);

    // Lan sees none of Minh's reflections.
    const lanSelect = await attempt(db, { user: lan.userId }, "select body from public.reflections");
    expect(lanSelect.ok && lanSelect.rows).toEqual([]);

    // Lan cannot write a reflection under Minh's user id.
    const lanInsert = await attempt(
      db,
      { user: lan.userId },
      "insert into public.reflections (user_id, body) values ($1, $2)",
      [minh.userId, "Imposter"],
    );
    expect(lanInsert.ok).toBe(false);
    if (!lanInsert.ok) expect(lanInsert.code).toBe("42501");

    // Anonymous callers read nothing: no privilege or no rows.
    const anon = await attempt(db, "anon", "select body from public.reflections");
    if (!anon.ok) expect(anon.code).toBe("42501");
    else expect(anon.rows).toEqual([]);
  });
});
