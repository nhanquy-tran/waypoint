import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { attempt, createDb, createUser } from "./harness";

type Db = Parameters<typeof attempt>[0];

// Calls the role-change function as `caller`; the target and new role are passed by position.
function setRole(db: Db, caller: string, target: string, role: string): ReturnType<typeof attempt> {
  return attempt(
    db,
    { user: caller },
    "select public.admin_set_role($1::uuid, $2::public.app_role)",
    [target, role],
  );
}

describe("admin roles", () => {
  it("promote a counselor", async () => {
    const db = await createDb();
    const an = await createUser(db, "An", "admin");
    const hoa = await createUser(db, "Hoa");

    const res = await setRole(db, an.userId, hoa.userId, "counselor");
    expect(res.ok).toBe(true);

    // Hoa's role is now counselor.
    const role = await attempt(db, { user: hoa.userId }, "select role from public.profiles where id = $1", [
      hoa.userId,
    ]);
    expect(role.ok && role.rows).toEqual([{ role: "counselor" }]);

    // One set_role entry by An for Hoa: detail = {"from": "student", "to": "counselor"}.
    const log = await attempt(
      db,
      { user: an.userId },
      "select action, actor_id, target_id, detail from public.audit_log",
    );
    expect(log.ok && log.rows).toEqual([
      { action: "set_role", actor_id: an.userId, target_id: hoa.userId, detail: { from: "student", to: "counselor" } },
    ]);
  });

  it("counselor and student", async () => {
    const db = await createDb();
    const hoa = await createUser(db, "Hoa", "counselor");
    const minh = await createUser(db, "Minh");

    // One pre-existing audit entry, written by the server (service role).
    const seed = await attempt(
      db,
      "service",
      "insert into public.audit_log (actor_id, action, target_id, detail) values ($1, 'set_role', $2, $3::jsonb)",
      [hoa.userId, minh.userId, JSON.stringify({ from: "student", to: "counselor" })],
    );
    expect(seed.ok).toBe(true);

    // Hoa is a counselor, not an admin: promoting Minh to admin is refused with 42501.
    const call = await setRole(db, hoa.userId, minh.userId, "admin");
    expect(call.ok).toBe(false);
    if (!call.ok) expect(call.code).toBe("42501");

    // Minh sees no audit entries (only admins do), even though one exists.
    const select = await attempt(db, { user: minh.userId }, "select id from public.audit_log");
    expect(select.ok && select.rows).toEqual([]);

    // No one writes the log directly.
    const insert = await attempt(db, { user: minh.userId }, "insert into public.audit_log (action) values ('set_role')");
    expect(insert.ok).toBe(false);
    if (!insert.ok) expect(insert.code).toBe("42501");

    // Minh is still a student.
    const role = await attempt(db, { user: minh.userId }, "select public.current_app_role() as role");
    expect(role.ok && role.rows).toEqual([{ role: "student" }]);
  });

  it("refusals", async () => {
    const db = await createDb();
    const an = await createUser(db, "An", "admin");

    // Unknown target: a random uuid that matches no profile.
    const unknown = await setRole(db, an.userId, randomUUID(), "counselor");
    expect(unknown.ok).toBe(false);
    if (!unknown.ok) expect(unknown.code).toBe("22023");

    // An admin cannot give themselves a role other than admin.
    const self = await setRole(db, an.userId, an.userId, "student");
    expect(self.ok).toBe(false);
    if (!self.ok) expect(self.code).toBe("22023");

    // An is still an admin.
    const role = await attempt(db, { user: an.userId }, "select public.current_app_role() as role");
    expect(role.ok && role.rows).toEqual([{ role: "admin" }]);

    // Both refusals wrote nothing.
    const log = await attempt(db, { user: an.userId }, "select count(*)::int as n from public.audit_log");
    expect(log.ok && log.rows).toEqual([{ n: 0 }]);
  });

  it("target deleted", async () => {
    const db = await createDb();
    const an = await createUser(db, "An", "admin");
    const hoa = await createUser(db, "Hoa");

    const res = await setRole(db, an.userId, hoa.userId, "counselor");
    expect(res.ok).toBe(true);

    // Deleting Hoa's account (the harness's superuser stands in for the service role, which
    // has no grant on auth.users here) cascades through profiles and clears the target link.
    await db.query("delete from auth.users where id = $1", [hoa.userId]);

    const log = await attempt(db, { user: an.userId }, "select action, actor_id, target_id from public.audit_log");
    expect(log.ok && log.rows).toEqual([{ action: "set_role", actor_id: an.userId, target_id: null }]);
  });
});
