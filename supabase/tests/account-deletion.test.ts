import { describe, expect, it } from "vitest";
import { attempt, createDb, createUser } from "./harness";

describe("delete_my_account", () => {
  it("a student deletes their account", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");

    const res = await attempt(db, { user: minh.userId }, "select public.delete_my_account($1)", ["DELETE"]);
    expect(res.ok).toBe(true);

    const users = await db.query<{ id: string }>("select id from auth.users order by id");
    const profiles = await db.query<{ id: string }>("select id from public.profiles order by id");
    expect(users.rows.map((row) => row.id)).toEqual([lan.userId]);
    expect(profiles.rows.map((row) => row.id)).toEqual([lan.userId]);
  });

  it("wrong confirmation word", async () => {
    const db = await createDb();
    const { userId } = await createUser(db, "Minh");

    const wrongCase = await attempt(db, { user: userId }, "select public.delete_my_account($1)", ["delete"]);
    expect(wrongCase.ok).toBe(false);
    if (!wrongCase.ok) expect(wrongCase.code).toBe("22023");

    const empty = await attempt(db, { user: userId }, "select public.delete_my_account($1)", [""]);
    expect(empty.ok).toBe(false);
    if (!empty.ok) expect(empty.code).toBe("22023");

    const profiles = await db.query<{ id: string }>("select id from public.profiles");
    expect(profiles.rows.map((row) => row.id)).toEqual([userId]);
  });

  it("anonymous caller", async () => {
    const db = await createDb();
    const { userId } = await createUser(db, "Minh");

    const res = await attempt(db, "anon", "select public.delete_my_account($1)", ["DELETE"]);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe("42501");

    const profiles = await db.query<{ id: string }>("select id from public.profiles");
    expect(profiles.rows.map((row) => row.id)).toEqual([userId]);
  });
});
