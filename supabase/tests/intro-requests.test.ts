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

// Sends an intro request as `sender` to `recipient` with the given topic and returns the outcome.
async function send(
  db: Db,
  sender: string,
  recipient: string,
  topic: string,
): Promise<ReturnType<typeof attempt>> {
  return attempt(
    db,
    { user: sender },
    "select public.send_intro_request($1, $2, $3) as id",
    [recipient, topic, ""],
  );
}

describe("intro requests", () => {
  it("send and refusals", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");
    const tuan = await createUser(db, "Tuan");
    const hoa = await createUser(db, "Hoa", "counselor");

    // Lan is a visible student; Tuan hides his profile; Hoa is staff, not a student.
    await addProfile(db, lan.userId, { lookingFor: "A designer" });
    await addProfile(db, tuan.userId, { visible: false });

    const toLan = await send(db, minh.userId, lan.userId, "Science fair team");
    expect(toLan.ok).toBe(true);

    // Minh can read the request he sent; it starts pending.
    const pending = await attempt(
      db,
      { user: minh.userId },
      "select status from public.intro_requests where sender_id = $1 and recipient_id = $2",
      [minh.userId, lan.userId],
    );
    expect(pending.ok && pending.rows).toEqual([{ status: "pending" }]);

    // Hidden profile, non-student and self all refuse with SQLSTATE 22023.
    const toTuan = await send(db, minh.userId, tuan.userId, "Science fair team");
    expect(toTuan.ok).toBe(false);
    if (!toTuan.ok) expect(toTuan.code).toBe("22023");

    const toHoa = await send(db, minh.userId, hoa.userId, "Science fair team");
    expect(toHoa.ok).toBe(false);
    if (!toHoa.ok) expect(toHoa.code).toBe("22023");

    const toSelf = await send(db, minh.userId, minh.userId, "Science fair team");
    expect(toSelf.ok).toBe(false);
    if (!toSelf.ok) expect(toSelf.code).toBe("22023");
  });

  it("one open request per pair", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");
    await addProfile(db, minh.userId, { lookingFor: "An artist" });
    await addProfile(db, lan.userId, { lookingFor: "A designer" });

    const first = await send(db, minh.userId, lan.userId, "Science fair team");
    expect(first.ok).toBe(true);

    // A second request in the same direction hits the unique pair index.
    const second = await send(db, minh.userId, lan.userId, "Another topic");
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.code).toBe("23505");

    // The reverse direction hits the same index (one open request per pair).
    const reverse = await send(db, lan.userId, minh.userId, "Hello");
    expect(reverse.ok).toBe(false);
    if (!reverse.ok) expect(reverse.code).toBe("23505");
  });

  it("decline then ask again", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");
    await addProfile(db, minh.userId, { lookingFor: "An artist" });
    await addProfile(db, lan.userId, { lookingFor: "A designer" });

    const sent = await send(db, minh.userId, lan.userId, "Science fair team");
    expect(sent.ok).toBe(true);
    if (!sent.ok) return;
    const id = sent.rows[0].id as string;

    // The sender is not the recipient: Minh cannot answer his own request.
    const selfAnswer = await attempt(
      db,
      { user: minh.userId },
      "select public.answer_intro_request($1, $2)",
      [id, true],
    );
    expect(selfAnswer.ok).toBe(false);
    if (!selfAnswer.ok) expect(selfAnswer.code).toBe("42501");

    // Lan declines, which frees the pair for a later request.
    const decline = await attempt(
      db,
      { user: lan.userId },
      "select public.answer_intro_request($1, $2)",
      [id, false],
    );
    expect(decline.ok).toBe(true);

    const declined = await attempt(
      db,
      { user: minh.userId },
      "select status from public.intro_requests where id = $1",
      [id],
    );
    expect(declined.ok && declined.rows).toEqual([{ status: "declined" }]);

    const again = await send(db, minh.userId, lan.userId, "Another try");
    expect(again.ok).toBe(true);

    const pending = await attempt(
      db,
      { user: minh.userId },
      "select count(*)::int as n from public.intro_requests where sender_id = $1 and recipient_id = $2 and status = 'pending'",
      [minh.userId, lan.userId],
    );
    expect(pending.ok && pending.rows).toEqual([{ n: 1 }]);
  });

  it("before and after accepting", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");
    const tuan = await createUser(db, "Tuan");
    await addProfile(db, lan.userId, { lookingFor: "A designer" });

    const sent = await send(db, minh.userId, lan.userId, "Science fair team");
    expect(sent.ok).toBe(true);
    if (!sent.ok) return;
    const id = sent.rows[0].id as string;

    // While pending, not even the sender can see the other's email.
    const before = await attempt(db, { user: minh.userId }, "select public.intro_contact($1)", [id]);
    expect(before.ok).toBe(false);
    if (!before.ok) expect(before.code).toBe("42501");

    const accept = await attempt(
      db,
      { user: lan.userId },
      "select public.answer_intro_request($1, $2)",
      [id, true],
    );
    expect(accept.ok).toBe(true);

    // After acceptance, each side sees the other's email.
    const minhContact = await attempt(db, { user: minh.userId }, "select public.intro_contact($1) as email", [id]);
    expect(minhContact.ok && minhContact.rows).toEqual([{ email: `${lan.userId}@example.com` }]);

    const lanContact = await attempt(db, { user: lan.userId }, "select public.intro_contact($1) as email", [id]);
    expect(lanContact.ok && lanContact.rows).toEqual([{ email: `${minh.userId}@example.com` }]);

    // Anyone else is refused.
    const tuanContact = await attempt(db, { user: tuan.userId }, "select public.intro_contact($1)", [id]);
    expect(tuanContact.ok).toBe(false);
    if (!tuanContact.ok) expect(tuanContact.code).toBe("42501");
  });

  it("a third student", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");
    const tuan = await createUser(db, "Tuan");
    await addProfile(db, lan.userId, { lookingFor: "A designer" });

    const sent = await send(db, minh.userId, lan.userId, "Science fair team");
    expect(sent.ok).toBe(true);

    // A third student sees none of the pair's requests.
    const select = await attempt(db, { user: tuan.userId }, "select id from public.intro_requests");
    expect(select.ok && select.rows).toEqual([]);

    // Writes go through the functions only: a direct update has no grant.
    const update = await attempt(
      db,
      { user: minh.userId },
      "update public.intro_requests set status = 'accepted' where sender_id = $1 and recipient_id = $2",
      [minh.userId, lan.userId],
    );
    expect(update.ok).toBe(false);
    if (!update.ok) expect(update.code).toBe("42501");
  });
});
