import { describe, expect, it } from "vitest";
import { attempt, createDb, createUser } from "./harness";

// A valid answer set has all six keys the database checks for.
function answers(interests: string[]): string {
  return JSON.stringify({
    interests,
    strengths: ["focus"],
    team: "solo",
    style: "hands-on",
    values: ["curiosity"],
    goals: ["explore"],
  });
}

describe("quiz responses", () => {
  it("save then retake", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");

    const first = await attempt(
      db,
      { user: minh.userId },
      "insert into public.quiz_responses (user_id, answers) values ($1, $2::jsonb)",
      [minh.userId, answers(["coding"])],
    );
    expect(first.ok).toBe(true);

    const retake = await attempt(
      db,
      { user: minh.userId },
      "insert into public.quiz_responses (user_id, answers) values ($1, $2::jsonb) on conflict (user_id) do update set answers = excluded.answers, updated_at = now()",
      [minh.userId, answers(["music"])],
    );
    expect(retake.ok).toBe(true);

    // One row (user_id is the primary key), holding the replaced interests.
    const row = await attempt(
      db,
      { user: minh.userId },
      "select answers -> 'interests' as interests from public.quiz_responses where user_id = $1",
      [minh.userId],
    );
    expect(row.ok && row.rows).toEqual([{ interests: ["music"] }]);
  });

  it("missing key", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");

    // Five of the six required keys: no "goals".
    const withoutGoals = JSON.stringify({ interests: [], strengths: [], team: "", style: "", values: [] });
    const missing = await attempt(
      db,
      { user: minh.userId },
      "insert into public.quiz_responses (user_id, answers) values ($1, $2::jsonb)",
      [minh.userId, withoutGoals],
    );
    expect(missing.ok).toBe(false);
    if (!missing.ok) expect(missing.code).toBe("23514");

    // jsonb_typeof(answers) is 'array', not 'object'.
    const asArray = JSON.stringify(["a", "b"]);
    const array = await attempt(
      db,
      { user: minh.userId },
      "insert into public.quiz_responses (user_id, answers) values ($1, $2::jsonb)",
      [minh.userId, asArray],
    );
    expect(array.ok).toBe(false);
    if (!array.ok) expect(array.code).toBe("23514");
  });

  it("another student and an anonymous caller", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");

    const saved = await attempt(
      db,
      { user: minh.userId },
      "insert into public.quiz_responses (user_id, answers) values ($1, $2::jsonb)",
      [minh.userId, answers(["coding"])],
    );
    expect(saved.ok).toBe(true);

    const lanSelect = await attempt(db, { user: lan.userId }, "select user_id, answers from public.quiz_responses");
    expect(lanSelect.ok && lanSelect.rows).toEqual([]);

    const lanInsert = await attempt(
      db,
      { user: lan.userId },
      "insert into public.quiz_responses (user_id, answers) values ($1, $2::jsonb)",
      [minh.userId, answers(["music"])],
    );
    expect(lanInsert.ok).toBe(false);
    if (!lanInsert.ok) expect(lanInsert.code).toBe("42501");

    const anon = await attempt(db, "anon", "select user_id, answers from public.quiz_responses");
    expect(anon.ok ? anon.rows : []).toEqual([]);
  });

  it("deleting the account removes the answers", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");

    const saved = await attempt(
      db,
      { user: minh.userId },
      "insert into public.quiz_responses (user_id, answers) values ($1, $2::jsonb)",
      [minh.userId, answers(["coding"])],
    );
    expect(saved.ok).toBe(true);

    // Deleting the account cascades from auth.users through profiles to quiz_responses.
    await db.query("delete from auth.users where id = $1", [minh.userId]);

    const remaining = await attempt(
      db,
      "service",
      "select count(*)::int as n from public.quiz_responses where user_id = $1",
      [minh.userId],
    );
    expect(remaining.ok && remaining.rows).toEqual([{ n: 0 }]);
  });
});
