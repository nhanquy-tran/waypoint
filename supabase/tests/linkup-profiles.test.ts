import { describe, expect, it } from "vitest";
import { attempt, createDb, createUser } from "./harness";

type Db = Parameters<typeof attempt>[0];

// Each user writes only their own LinkUp profile (owner-only RLS).
async function addProfile(
  db: Db,
  userId: string,
  fields: { lookingFor?: string; project?: string; visible?: boolean } = {},
): Promise<void> {
  const res = await attempt(
    db,
    { user: userId },
    "insert into public.linkup_profiles (user_id, looking_for, project, visible) values ($1, $2, $3, $4)",
    [userId, fields.lookingFor ?? "", fields.project ?? "", fields.visible ?? true],
  );
  expect(res.ok).toBe(true);
}

describe("linkup profiles", () => {
  it("create, edit and limits", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");

    const inserted = await attempt(
      db,
      { user: minh.userId },
      "insert into public.linkup_profiles (user_id, looking_for) values ($1, $2)",
      [minh.userId, "A designer for a study app"],
    );
    expect(inserted.ok).toBe(true);

    const updated = await attempt(
      db,
      { user: minh.userId },
      "update public.linkup_profiles set project = $2 where user_id = $1",
      [minh.userId, "A study-buddy app"],
    );
    expect(updated.ok).toBe(true);

    // Visible by default, and the project update took effect.
    const row = await attempt(
      db,
      { user: minh.userId },
      "select project, visible from public.linkup_profiles where user_id = $1",
      [minh.userId],
    );
    expect(row.ok && row.rows).toEqual([{ project: "A study-buddy app", visible: true }]);

    // Nine interests exceed the eight-interest limit (cardinality <= 8).
    const nine = await attempt(
      db,
      { user: minh.userId },
      "update public.linkup_profiles set interests = array['a','b','c','d','e','f','g','h','i'] where user_id = $1",
      [minh.userId],
    );
    expect(nine.ok).toBe(false);
    if (!nine.ok) expect(nine.code).toBe("23514");
  });

  it("no direct access to others", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");

    await addProfile(db, minh.userId, { lookingFor: "An artist" });
    await addProfile(db, lan.userId, { lookingFor: "A designer" });

    // Minh selects all LinkUp profiles: RLS shows only his own row.
    const select = await attempt(db, { user: minh.userId }, "select user_id from public.linkup_profiles");
    expect(select.ok && select.rows).toEqual([{ user_id: minh.userId }]);

    // Minh updates Lan's row: the policy filters to his own rows, so nothing changes.
    const update = await attempt(
      db,
      { user: minh.userId },
      "update public.linkup_profiles set looking_for = 'Hijacked' where user_id = $1",
      [lan.userId],
    );
    expect(update.ok).toBe(true);
    if (update.ok) expect(update.affected).toBe(0);

    // Lan's row is untouched.
    const lanRow = await attempt(
      db,
      { user: lan.userId },
      "select looking_for from public.linkup_profiles where user_id = $1",
      [lan.userId],
    );
    expect(lanRow.ok && lanRow.rows).toEqual([{ looking_for: "A designer" }]);
  });

  it("visible, hidden and staff", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");
    const tuan = await createUser(db, "Tuan");
    const hoa = await createUser(db, "Hoa", "counselor");

    // Lan has a campus and grade for the directory to return.
    const lanEdit = await attempt(
      db,
      { user: lan.userId },
      "update public.profiles set campus = $2, grade = $3 where id = $1",
      [lan.userId, "North", 9],
    );
    expect(lanEdit.ok).toBe(true);

    await addProfile(db, minh.userId, { lookingFor: "An artist" });
    await addProfile(db, lan.userId, { lookingFor: "A designer", project: "Study app" });
    await addProfile(db, tuan.userId, { visible: false });
    await addProfile(db, hoa.userId, { lookingFor: "Volunteers" });

    // Minh sees only Lan: Minh is the caller, Tuan is hidden, Hoa is not a student.
    const dir = await attempt(db, { user: minh.userId }, "select * from public.linkup_directory()");
    expect(dir.ok).toBe(true);
    if (!dir.ok) return;
    expect(dir.rows).toHaveLength(1);
    const row = dir.rows[0];
    expect(row.user_id).toBe(lan.userId);
    expect(row.display_name).toBe("Lan");
    expect(row.campus).toBe("North");
    expect(row.grade).toBe(9);
    // The directory contract: name, campus, grade, looking_for, project, interests, strengths — no email.
    expect(Object.keys(row).sort()).toEqual(
      ["campus", "display_name", "grade", "interests", "looking_for", "project", "strengths", "user_id"].sort(),
    );
  });

  it("hiding and anonymous", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");

    await addProfile(db, lan.userId, { lookingFor: "A designer" });

    // Lan hides her profile.
    const hide = await attempt(
      db,
      { user: lan.userId },
      "update public.linkup_profiles set visible = false where user_id = $1",
      [lan.userId],
    );
    expect(hide.ok).toBe(true);

    // Minh now sees no rows.
    const dir = await attempt(db, { user: minh.userId }, "select * from public.linkup_directory()");
    expect(dir.ok && dir.rows).toEqual([]);

    // Signed-out callers are refused.
    const anon = await attempt(db, "anon", "select * from public.linkup_directory()");
    expect(anon.ok).toBe(false);
    if (!anon.ok) expect(anon.code).toBe("42501");
  });
});
