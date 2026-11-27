import { describe, expect, it } from "vitest";
import { attempt, createDb, createUser } from "./harness";

type Db = Parameters<typeof attempt>[0];

// The catalogue is written by the service role only; students and anonymous callers just read.
async function addActivity(db: Db, title: string, category = "arts"): Promise<string> {
  const res = await attempt(
    db,
    "service",
    "insert into public.activities (title, category) values ($1, $2) returning id",
    [title, category],
  );
  expect(res.ok).toBe(true);
  return res.ok ? (res.rows[0] as { id: string }).id : "";
}

describe("activities", () => {
  it("reading and writing the catalogue", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");

    const first = await attempt(
      db,
      "service",
      "insert into public.activities (title, category) values ($1, $2)",
      ["Robotics club", "technology"],
    );
    expect(first.ok).toBe(true);
    const second = await attempt(
      db,
      "service",
      "insert into public.activities (title, category) values ($1, $2)",
      ["Art club", "arts"],
    );
    expect(second.ok).toBe(true);

    // A signed-in student reads the catalogue, which also holds the seeded examples (#29).
    const read = await attempt(
      db,
      { user: minh.userId },
      "select title from public.activities order by title",
    );
    const titles = read.ok ? read.rows.map((r) => r.title) : [];
    expect(titles).toEqual(expect.arrayContaining(["Art club", "Robotics club"]));

    // Students cannot write the catalogue.
    const write = await attempt(
      db,
      { user: minh.userId },
      "insert into public.activities (title, category) values ($1, $2)",
      ["Minh's club", "sports"],
    );
    expect(write.ok).toBe(false);
    if (!write.ok) expect(write.code).toBe("42501");

    // Anonymous callers read none: either no privilege or no rows.
    const anon = await attempt(db, "anon", "select title from public.activities");
    if (!anon.ok) expect(anon.code).toBe("42501");
    else expect(anon.rows).toEqual([]);
  });

  it("catalogue checks", async () => {
    const db = await createDb();

    // 'cooking' is outside the allowed category list.
    const badCategory = await attempt(
      db,
      "service",
      "insert into public.activities (title, category) values ($1, $2)",
      ["Cooking club", "cooking"],
    );
    expect(badCategory.ok).toBe(false);
    if (!badCategory.ok) expect(badCategory.code).toBe("23514");

    // A blank title fails the 1..120 trimmed-length check.
    const emptyTitle = await attempt(
      db,
      "service",
      "insert into public.activities (title, category) values ($1, $2)",
      ["", "arts"],
    );
    expect(emptyTitle.ok).toBe(false);
    if (!emptyTitle.ok) expect(emptyTitle.code).toBe("23514");
  });

  it("save, progress and complete", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");

    const activityId = await addActivity(db, "Debate club", "leadership");

    const saved = await attempt(
      db,
      { user: minh.userId },
      "insert into public.saved_activities (user_id, activity_id) values ($1, $2)",
      [minh.userId, activityId],
    );
    expect(saved.ok).toBe(true);

    const progress = await attempt(
      db,
      { user: minh.userId },
      "update public.saved_activities set status = 'in_progress' where user_id = $1 and activity_id = $2",
      [minh.userId, activityId],
    );
    expect(progress.ok).toBe(true);

    const completed = await attempt(
      db,
      { user: minh.userId },
      "update public.saved_activities set status = 'completed' where user_id = $1 and activity_id = $2",
      [minh.userId, activityId],
    );
    expect(completed.ok).toBe(true);

    const row = await attempt(
      db,
      { user: minh.userId },
      "select status from public.saved_activities where user_id = $1 and activity_id = $2",
      [minh.userId, activityId],
    );
    expect(row.ok && row.rows).toEqual([{ status: "completed" }]);
  });

  it("invalid status and double save", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");

    const activityId = await addActivity(db, "Debate club", "leadership");

    const saved = await attempt(
      db,
      { user: minh.userId },
      "insert into public.saved_activities (user_id, activity_id) values ($1, $2)",
      [minh.userId, activityId],
    );
    expect(saved.ok).toBe(true);

    // The (user_id, activity_id) primary key rejects a second save.
    const again = await attempt(
      db,
      { user: minh.userId },
      "insert into public.saved_activities (user_id, activity_id) values ($1, $2)",
      [minh.userId, activityId],
    );
    expect(again.ok).toBe(false);
    if (!again.ok) expect(again.code).toBe("23505");

    // 'done' is not one of the allowed statuses.
    const done = await attempt(
      db,
      { user: minh.userId },
      "update public.saved_activities set status = 'done' where user_id = $1 and activity_id = $2",
      [minh.userId, activityId],
    );
    expect(done.ok).toBe(false);
    if (!done.ok) expect(done.code).toBe("23514");
  });

  it("another student", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");

    const activityId = await addActivity(db, "Debate club", "leadership");

    const saved = await attempt(
      db,
      { user: minh.userId },
      "insert into public.saved_activities (user_id, activity_id) values ($1, $2)",
      [minh.userId, activityId],
    );
    expect(saved.ok).toBe(true);

    // Lan sees none of Minh's saved activities.
    const lanSelect = await attempt(db, { user: lan.userId }, "select activity_id from public.saved_activities");
    expect(lanSelect.ok && lanSelect.rows).toEqual([]);

    // Lan cannot change Minh's row: the update policy filters to Lan's own rows, so nothing changes.
    const lanUpdate = await attempt(
      db,
      { user: lan.userId },
      "update public.saved_activities set status = 'completed' where user_id = $1 and activity_id = $2",
      [minh.userId, activityId],
    );
    expect(lanUpdate.ok).toBe(true);
    if (lanUpdate.ok) expect(lanUpdate.affected).toBe(0);

    // Lan cannot write a row under Minh's user id.
    const lanInsert = await attempt(
      db,
      { user: lan.userId },
      "insert into public.saved_activities (user_id, activity_id) values ($1, $2)",
      [minh.userId, activityId],
    );
    expect(lanInsert.ok).toBe(false);
    if (!lanInsert.ok) expect(lanInsert.code).toBe("42501");

    // Minh's row is untouched.
    const minhRow = await attempt(
      db,
      { user: minh.userId },
      "select status from public.saved_activities where user_id = $1 and activity_id = $2",
      [minh.userId, activityId],
    );
    expect(minhRow.ok && minhRow.rows).toEqual([{ status: "saved" }]);
  });

  it("deleting a saved activity", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");

    const activityId = await addActivity(db, "Debate club", "leadership");

    const saved = await attempt(
      db,
      { user: minh.userId },
      "insert into public.saved_activities (user_id, activity_id, status) values ($1, $2, 'completed')",
      [minh.userId, activityId],
    );
    expect(saved.ok).toBe(true);

    // A saved activity cannot be deleted, so nobody's progress silently disappears.
    const del = await attempt(db, "service", "delete from public.activities where id = $1", [activityId]);
    expect(del.ok).toBe(false);
    if (!del.ok) expect(del.code).toBe("23503");

    // Minh's completed row is intact.
    const row = await attempt(
      db,
      { user: minh.userId },
      "select status from public.saved_activities where user_id = $1 and activity_id = $2",
      [minh.userId, activityId],
    );
    expect(row.ok && row.rows).toEqual([{ status: "completed" }]);
  });
});
