import { describe, expect, it } from "vitest";
import { attempt, createDb, createUser } from "./harness";

type Db = Parameters<typeof attempt>[0];

// A partner creates their organisation as themselves; RLS ties it to their id.
async function createOrganisation(db: Db, ownerId: string, name: string, website = ""): Promise<string> {
  const res = await attempt(
    db,
    { user: ownerId },
    "insert into public.organisations (owner_id, name, website) values ($1, $2, $3) returning id",
    [ownerId, name, website],
  );
  expect(res.ok).toBe(true);
  return res.ok ? (res.rows[0] as { id: string }).id : "";
}

// A partner posts a real activity (is_example false) for their organisation.
async function addPartnerActivity(
  db: Db,
  partnerId: string,
  organisationId: string,
  title: string,
  category = "technology",
): Promise<string> {
  const res = await attempt(
    db,
    { user: partnerId },
    "insert into public.activities (title, category, organisation_id, is_example) values ($1, $2, $3, false) returning id",
    [title, category, organisationId],
  );
  expect(res.ok).toBe(true);
  return res.ok ? (res.rows[0] as { id: string }).id : "";
}

describe("partner organisations", () => {
  it("create, edit and read", async () => {
    const db = await createDb();
    const bao = await createUser(db, "Bao", "partner");
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");

    const created = await attempt(
      db,
      { user: bao.userId },
      "insert into public.organisations (owner_id, name, website) values ($1, $2, $3)",
      [bao.userId, "Code Club Saigon", "https://codeclub.example"],
    );
    expect(created.ok).toBe(true);

    // Bao edits his own blurb.
    const updated = await attempt(
      db,
      { user: bao.userId },
      "update public.organisations set blurb = $2 where owner_id = $1",
      [bao.userId, "After-school coding club."],
    );
    expect(updated.ok).toBe(true);

    // A partner owns at most one organisation (unique owner): a second one is rejected.
    const second = await attempt(
      db,
      { user: bao.userId },
      "insert into public.organisations (owner_id, name) values ($1, $2)",
      [bao.userId, "Second Club"],
    );
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.code).toBe("23505");

    // A student is not a partner and cannot create one.
    const studentCreate = await attempt(
      db,
      { user: minh.userId },
      "insert into public.organisations (owner_id, name) values ($1, $2)",
      [minh.userId, "Minh's Club"],
    );
    expect(studentCreate.ok).toBe(false);
    if (!studentCreate.ok) expect(studentCreate.code).toBe("42501");

    // Bao's organisation keeps the new blurb.
    const row = await attempt(
      db,
      { user: bao.userId },
      "select name, blurb from public.organisations where owner_id = $1",
      [bao.userId],
    );
    expect(row.ok && row.rows).toEqual([{ name: "Code Club Saigon", blurb: "After-school coding club." }]);

    // Every signed-in user reads organisations: Lan sees the one Bao created.
    const read = await attempt(db, { user: lan.userId }, "select name from public.organisations order by name");
    expect(read.ok && read.rows).toEqual([{ name: "Code Club Saigon" }]);
  });

  it("invalid website", async () => {
    const db = await createDb();
    const bao = await createUser(db, "Bao", "partner");

    // 'http://' is not an allowed website: it must be empty or start with 'https://'.
    const res = await attempt(
      db,
      { user: bao.userId },
      "insert into public.organisations (owner_id, name, website) values ($1, $2, $3)",
      [bao.userId, "Plain Club", "http://plain.example"],
    );
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe("23514");
  });

  it("partner activities", async () => {
    const db = await createDb();
    const bao = await createUser(db, "Bao", "partner");
    const chi = await createUser(db, "Chi", "partner");
    const minh = await createUser(db, "Minh");

    const baoOrg = await createOrganisation(db, bao.userId, "Code Club Saigon");
    const chiOrg = await createOrganisation(db, chi.userId, "Chi's Studio");

    // Bao posts an activity for his own organisation.
    await addPartnerActivity(db, bao.userId, baoOrg, "Robotics Club");

    // Another partner's organisation is off-limits.
    const otherOrg = await attempt(
      db,
      { user: bao.userId },
      "insert into public.activities (title, category, organisation_id, is_example) values ($1, $2, $3, false)",
      ["Not Bao's", "arts", chiOrg],
    );
    expect(otherOrg.ok).toBe(false);
    if (!otherOrg.ok) expect(otherOrg.code).toBe("42501");

    // Partners cannot post example activities.
    const example = await attempt(
      db,
      { user: bao.userId },
      "insert into public.activities (title, category, organisation_id, is_example) values ($1, $2, $3, true)",
      ["Fake example", "arts", baoOrg],
    );
    expect(example.ok).toBe(false);
    if (!example.ok) expect(example.code).toBe("42501");

    // Students read Bao's activity with his organisation id.
    const read = await attempt(
      db,
      { user: minh.userId },
      "select title, organisation_id from public.activities where organisation_id = $1",
      [baoOrg],
    );
    expect(read.ok && read.rows).toEqual([{ title: "Robotics Club", organisation_id: baoOrg }]);

    // A partner cannot edit the seeded examples (is_example true): no row changes.
    const seeded = await attempt(
      db,
      { user: bao.userId },
      "update public.activities set title = $2 where title = $1",
      ["Build a Weather Station", "Renamed by Bao"],
    );
    expect(seeded.ok).toBe(true);
    if (seeded.ok) expect(seeded.affected).toBe(0);

    // The seeded title is untouched.
    const still = await attempt(
      db,
      { user: minh.userId },
      "select count(*)::int as n from public.activities where title = 'Build a Weather Station'",
    );
    expect(still.ok && still.rows).toEqual([{ n: 1 }]);
  });

  it("stats", async () => {
    const db = await createDb();
    const bao = await createUser(db, "Bao", "partner");
    const chi = await createUser(db, "Chi", "partner");
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");

    const baoOrg = await createOrganisation(db, bao.userId, "Code Club Saigon");
    const chiOrg = await createOrganisation(db, chi.userId, "Chi's Studio");
    const baoActivity = await addPartnerActivity(db, bao.userId, baoOrg, "Robotics Club");
    const chiActivity = await addPartnerActivity(db, chi.userId, chiOrg, "Photography");

    // Minh completed and Lan is in progress on Bao's activity; Minh also saved Chi's.
    const savedMinh = await attempt(
      db,
      { user: minh.userId },
      "insert into public.saved_activities (user_id, activity_id, status) values ($1, $2, 'completed')",
      [minh.userId, baoActivity],
    );
    expect(savedMinh.ok).toBe(true);
    const savedLan = await attempt(
      db,
      { user: lan.userId },
      "insert into public.saved_activities (user_id, activity_id, status) values ($1, $2, 'in_progress')",
      [lan.userId, baoActivity],
    );
    expect(savedLan.ok).toBe(true);
    const savedChi = await attempt(
      db,
      { user: minh.userId },
      "insert into public.saved_activities (user_id, activity_id, status) values ($1, $2, 'saved')",
      [minh.userId, chiActivity],
    );
    expect(savedChi.ok).toBe(true);

    // Bao sees only his own activity: 2 saves (Minh completed + Lan in progress), 1 completed,
    // and 2 distinct students. Chi's activity is excluded.
    const stats = await attempt(
      db,
      { user: bao.userId },
      "select activity_id, title, saved::int as saved, completed::int as completed, students::int as students from public.partner_activity_stats()",
    );
    expect(stats.ok && stats.rows).toEqual([
      { activity_id: baoActivity, title: "Robotics Club", saved: 2, completed: 1, students: 2 },
    ]);

    // A student is not a partner.
    const refused = await attempt(db, { user: minh.userId }, "select * from public.partner_activity_stats()");
    expect(refused.ok).toBe(false);
    if (!refused.ok) expect(refused.code).toBe("42501");
  });

  it("partner account deleted", async () => {
    const db = await createDb();
    const bao = await createUser(db, "Bao", "partner");
    const minh = await createUser(db, "Minh");

    const baoOrg = await createOrganisation(db, bao.userId, "Code Club Saigon");
    const baoActivity = await addPartnerActivity(db, bao.userId, baoOrg, "Robotics Club");

    const completed = await attempt(
      db,
      { user: minh.userId },
      "insert into public.saved_activities (user_id, activity_id, status) values ($1, $2, 'completed')",
      [minh.userId, baoActivity],
    );
    expect(completed.ok).toBe(true);

    // Bao's account is deleted (the harness superuser stands in for the service role, which has
    // no grant on auth.users here): the organisation cascades away, the activity is unlinked.
    await db.query("delete from auth.users where id = $1", [bao.userId]);

    const orgs = await db.query<{ n: number }>("select count(*)::int as n from public.organisations");
    expect(orgs.rows).toEqual([{ n: 0 }]);

    // The activity survives, unlinked from the deleted organisation.
    const activity = await db.query<{ organisation_id: string | null }>(
      "select organisation_id from public.activities where id = $1",
      [baoActivity],
    );
    expect(activity.rows).toEqual([{ organisation_id: null }]);

    // Minh's completed row remains: a student's progress outlives the partner.
    const saved = await db.query<{ status: string }>(
      "select status from public.saved_activities where user_id = $1 and activity_id = $2",
      [minh.userId, baoActivity],
    );
    expect(saved.rows).toEqual([{ status: "completed" }]);
  });
});
