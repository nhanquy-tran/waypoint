import { describe, expect, it } from "vitest";
import { attempt, createDb, createUser } from "./harness";

describe("profiles", () => {
  it("sign-up creates a student profile named from the account", async () => {
    const db = await createDb();
    const { userId } = await createUser(db, "Minh");
    const res = await attempt(db, { user: userId }, "select display_name, role, language from public.profiles");
    expect(res.ok && res.rows).toEqual([{ display_name: "Minh", role: "student", language: "en" }]);
  });

  it("a user sees only their own profile", async () => {
    const db = await createDb();
    const a = await createUser(db, "Minh");
    await createUser(db, "Lan");
    const res = await attempt(db, { user: a.userId }, "select id from public.profiles");
    expect(res.ok && res.rows).toEqual([{ id: a.userId }]);
  });

  it("anonymous callers see no profiles", async () => {
    const db = await createDb();
    await createUser(db, "Minh");
    const res = await attempt(db, "anon", "select id from public.profiles");
    expect(res.ok ? res.rows : []).toEqual([]);
  });

  it("a student can edit their name, campus, grade and language but not their role", async () => {
    const db = await createDb();
    const { userId } = await createUser(db, "Minh");
    const edit = await attempt(
      db,
      { user: userId },
      "update public.profiles set display_name = 'Minh T', campus = 'Central Park', grade = 10, language = 'vi' where id = $1",
      [userId],
    );
    expect(edit.ok).toBe(true);
    const role = await attempt(db, { user: userId }, "update public.profiles set role = 'admin' where id = $1", [userId]);
    expect(role.ok).toBe(false);
    if (!role.ok) expect(role.code).toBe("42501");
  });

  it("rejects a grade outside 6 to 12", async () => {
    const db = await createDb();
    const { userId } = await createUser(db, "Minh");
    const res = await attempt(db, { user: userId }, "update public.profiles set grade = 13 where id = $1", [userId]);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe("23514");
  });

  it("current_app_role returns the caller's role", async () => {
    const db = await createDb();
    const { userId } = await createUser(db, "Hoa", "counselor");
    const res = await attempt(db, { user: userId }, "select public.current_app_role() as role");
    expect(res.ok && res.rows).toEqual([{ role: "counselor" }]);
  });
});
