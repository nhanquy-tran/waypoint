import { describe, expect, it } from "vitest";
import { attempt, createDb, createUser } from "./harness";

// A stored map only needs to satisfy the database check: an object with a `themes` array.
// The app validates the full CareerMap shape before insert (decision 0003).
function mapJson(themes: unknown[] = ["coding"]): string {
  return JSON.stringify({ summary: "You like building things.", themes });
}

describe("career maps", () => {
  it("two maps, latest wins", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");

    const rules = await attempt(
      db,
      { user: minh.userId },
      "insert into public.career_maps (user_id, source, map) values ($1, $2, $3::jsonb)",
      [minh.userId, "rules", mapJson(["music"])],
    );
    expect(rules.ok).toBe(true);

    const ai = await attempt(
      db,
      { user: minh.userId },
      "insert into public.career_maps (user_id, source, map) values ($1, $2, $3::jsonb)",
      [minh.userId, "ai", mapJson(["coding"])],
    );
    expect(ai.ok).toBe(true);

    // Two rows exist; the newest (the ai map inserted second) is the one returned.
    const latest = await attempt(db, { user: minh.userId }, "select source from public.latest_career_map()");
    expect(latest.ok && latest.rows).toEqual([{ source: "ai" }]);
  });

  it("no map yet", async () => {
    const db = await createDb();
    const lan = await createUser(db, "Lan");

    const latest = await attempt(db, { user: lan.userId }, "select * from public.latest_career_map()");
    expect(latest.ok && latest.rows).toEqual([]);
  });

  it("invalid rows and edits", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");

    const saved = await attempt(
      db,
      { user: minh.userId },
      "insert into public.career_maps (user_id, source, map) values ($1, $2, $3::jsonb)",
      [minh.userId, "ai", mapJson(["coding"])],
    );
    expect(saved.ok).toBe(true);

    // source outside ('ai', 'rules') violates the check constraint.
    const manual = await attempt(
      db,
      { user: minh.userId },
      "insert into public.career_maps (user_id, source, map) values ($1, $2, $3::jsonb)",
      [minh.userId, "manual", mapJson(["coding"])],
    );
    expect(manual.ok).toBe(false);
    if (!manual.ok) expect(manual.code).toBe("23514");

    // No themes array: {"summary": "x"} has map -> 'themes' = null, not an array.
    const noThemes = await attempt(
      db,
      { user: minh.userId },
      "insert into public.career_maps (user_id, source, map) values ($1, $2, $3::jsonb)",
      [minh.userId, "ai", JSON.stringify({ summary: "x" })],
    );
    expect(noThemes.ok).toBe(false);
    if (!noThemes.ok) expect(noThemes.code).toBe("23514");

    // Maps are history: no update or delete is granted to students.
    const update = await attempt(
      db,
      { user: minh.userId },
      "update public.career_maps set source = 'rules' where user_id = $1",
      [minh.userId],
    );
    expect(update.ok).toBe(false);
    if (!update.ok) expect(update.code).toBe("42501");

    const del = await attempt(
      db,
      { user: minh.userId },
      "delete from public.career_maps where user_id = $1",
      [minh.userId],
    );
    expect(del.ok).toBe(false);
    if (!del.ok) expect(del.code).toBe("42501");

    // The rejected update and delete leave Minh's map unchanged.
    const remaining = await attempt(
      db,
      { user: minh.userId },
      "select source from public.career_maps where user_id = $1",
      [minh.userId],
    );
    expect(remaining.ok && remaining.rows).toEqual([{ source: "ai" }]);
  });

  it("another student and an anonymous caller", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");

    const saved = await attempt(
      db,
      { user: minh.userId },
      "insert into public.career_maps (user_id, source, map) values ($1, $2, $3::jsonb)",
      [minh.userId, "ai", mapJson(["coding"])],
    );
    expect(saved.ok).toBe(true);

    const lanSelect = await attempt(db, { user: lan.userId }, "select user_id, source from public.career_maps");
    expect(lanSelect.ok && lanSelect.rows).toEqual([]);

    // Lan cannot write a row under Minh's id: the insert policy checks user_id = auth.uid().
    const lanInsert = await attempt(
      db,
      { user: lan.userId },
      "insert into public.career_maps (user_id, source, map) values ($1, $2, $3::jsonb)",
      [minh.userId, "ai", mapJson(["music"])],
    );
    expect(lanInsert.ok).toBe(false);
    if (!lanInsert.ok) expect(lanInsert.code).toBe("42501");

    const anon = await attempt(db, "anon", "select user_id, source from public.career_maps");
    if (!anon.ok) expect(anon.code).toBe("42501");
    else expect(anon.rows).toEqual([]);
  });
});
