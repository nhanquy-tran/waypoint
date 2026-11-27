import { describe, expect, it } from "vitest";
import { attempt, createDb, createUser } from "./harness";

type Db = Parameters<typeof attempt>[0];

const setEmail = (db: Db, id: string, email: string) =>
  db.query("update public.profiles set email = $1 where id = $2", [email, id]);

describe("admin list users", () => {
  it("list, filter and refuse", async () => {
    const db = await createDb();
    const an = await createUser(db, "An", "admin");
    const hoa = await createUser(db, "Hoa", "counselor");
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");
    await setEmail(db, hoa.userId, "hoa@school.edu.vn");

    // Four rows ordered by display name then id: An, Hoa, Lan, Minh.
    const all = await attempt(
      db,
      { user: an.userId },
      "select id, display_name, email, role, campus from public.admin_list_users()",
    );
    expect(all.ok && all.rows).toEqual([
      { id: an.userId, display_name: "An", email: `${an.userId}@example.com`, role: "admin", campus: null },
      { id: hoa.userId, display_name: "Hoa", email: "hoa@school.edu.vn", role: "counselor", campus: null },
      { id: lan.userId, display_name: "Lan", email: `${lan.userId}@example.com`, role: "student", campus: null },
      { id: minh.userId, display_name: "Minh", email: `${minh.userId}@example.com`, role: "student", campus: null },
    ]);

    // 'HOA' matches Hoa's name and email, case-insensitively, and no one else.
    const hoaOnly = await attempt(
      db,
      { user: an.userId },
      "select display_name, email from public.admin_list_users('HOA')",
    );
    expect(hoaOnly.ok && hoaOnly.rows).toEqual([
      { display_name: "Hoa", email: "hoa@school.edu.vn" },
    ]);

    // An empty query with the student role returns the two students by name: Lan, Minh.
    const students = await attempt(
      db,
      { user: an.userId },
      "select display_name, role from public.admin_list_users('', 'student'::public.app_role)",
    );
    expect(students.ok && students.rows).toEqual([
      { display_name: "Lan", role: "student" },
      { display_name: "Minh", role: "student" },
    ]);

    // Minh is a student, not an admin.
    const refused = await attempt(db, { user: minh.userId }, "select * from public.admin_list_users()");
    expect(refused.ok).toBe(false);
    if (!refused.ok) expect(refused.code).toBe("42501");
  });
});
