import { describe, expect, it } from "vitest";
import { attempt, createDb, createUser } from "./harness";

type Db = Parameters<typeof attempt>[0];

// Seeds a profile's campus directly; the harness's superuser stands in for the server/setup path.
async function setCampus(db: Db, userId: string, campus: string): Promise<void> {
  await db.query("update public.profiles set campus = $1 where id = $2", [campus, userId]);
}

// Inserts a review as `counselorId` for `studentId`; the policy records the caller's own id.
function review(db: Db, counselorId: string, studentId: string, status: string, note: string) {
  return attempt(
    db,
    { user: counselorId },
    "insert into public.map_reviews (student_id, counselor_id, status, note) values ($1, $2, $3, $4)",
    [studentId, counselorId, status, note],
  );
}

describe("map reviews", () => {
  it("review then update", async () => {
    const db = await createDb();
    const hoa = await createUser(db, "Hoa", "counselor");
    const minh = await createUser(db, "Minh");
    await setCampus(db, hoa.userId, "Times City");
    await setCampus(db, minh.userId, "Times City");

    const insert = await review(db, hoa.userId, minh.userId, "needs_discussion", "Let's talk about the radar");
    expect(insert.ok).toBe(true);

    const update = await attempt(
      db,
      { user: hoa.userId },
      "update public.map_reviews set status = 'reviewed' where student_id = $1",
      [minh.userId],
    );
    expect(update.ok).toBe(true);

    // One review remains: status 'reviewed', the note untouched, and Hoa recorded as counselor.
    const rows = await attempt(db, "service", "select student_id, counselor_id, status, note from public.map_reviews");
    expect(rows.ok && rows.rows).toEqual([
      { student_id: minh.userId, counselor_id: hoa.userId, status: "reviewed", note: "Let's talk about the radar" },
    ]);
  });

  it("other campus, non-counselor and bad values", async () => {
    const db = await createDb();
    const hoa = await createUser(db, "Hoa", "counselor");
    const lan = await createUser(db, "Lan");
    const minh = await createUser(db, "Minh");
    await setCampus(db, hoa.userId, "Times City");
    await setCampus(db, lan.userId, "Ocean Park");
    await setCampus(db, minh.userId, "Times City");

    // Hoa cannot review a student on another campus: the insert policy fails closed.
    const otherCampus = await review(db, hoa.userId, lan.userId, "reviewed", "");
    expect(otherCampus.ok).toBe(false);
    if (!otherCampus.ok) expect(otherCampus.code).toBe("42501");

    // A student is not a counselor and cannot review themselves.
    const selfReview = await review(db, minh.userId, minh.userId, "reviewed", "");
    expect(selfReview.ok).toBe(false);
    if (!selfReview.ok) expect(selfReview.code).toBe("42501");

    // 'done' is not a valid status.
    const badStatus = await review(db, hoa.userId, minh.userId, "done", "");
    expect(badStatus.ok).toBe(false);
    if (!badStatus.ok) expect(badStatus.code).toBe("23514");

    // 1001 characters exceeds the 1000-character limit (1000 + 1 = 1001).
    const longNote = await review(db, hoa.userId, minh.userId, "reviewed", "x".repeat(1001));
    expect(longNote.ok).toBe(false);
    if (!longNote.ok) expect(longNote.code).toBe("23514");

    // None of the four failed writes left a row behind.
    const count = await attempt(db, "service", "select count(*)::int as n from public.map_reviews");
    expect(count.ok && count.rows).toEqual([{ n: 0 }]);
  });

  it("student reads the note", async () => {
    const db = await createDb();
    const hoa = await createUser(db, "Hoa", "counselor");
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");
    await setCampus(db, hoa.userId, "Times City");
    await setCampus(db, minh.userId, "Times City");
    await setCampus(db, lan.userId, "Times City");

    // Hoa reviews both students on her campus.
    expect((await review(db, hoa.userId, minh.userId, "reviewed", "Minh's note")).ok).toBe(true);
    expect((await review(db, hoa.userId, lan.userId, "needs_discussion", "Lan's note")).ok).toBe(true);

    // Minh reads only his own review, not Lan's.
    const read = await attempt(db, { user: minh.userId }, "select student_id, note from public.map_reviews");
    expect(read.ok && read.rows).toEqual([{ student_id: minh.userId, note: "Minh's note" }]);

    // His attempt to change the status changes no row or fails with 42501.
    const update = await attempt(
      db,
      { user: minh.userId },
      "update public.map_reviews set status = 'reviewed' where student_id = $1",
      [minh.userId],
    );
    const unchangedOrDenied = update.ok ? update.affected === 0 : update.code === "42501";
    expect(unchangedOrDenied).toBe(true);

    // The review still reads exactly as Hoa left it.
    const after = await attempt(
      db,
      "service",
      "select student_id, status, note from public.map_reviews where student_id = $1",
      [minh.userId],
    );
    expect(after.ok && after.rows).toEqual([{ student_id: minh.userId, status: "reviewed", note: "Minh's note" }]);
  });

  it("counselor leaves", async () => {
    const db = await createDb();
    const hoa = await createUser(db, "Hoa", "counselor");
    const minh = await createUser(db, "Minh");
    await setCampus(db, hoa.userId, "Times City");
    await setCampus(db, minh.userId, "Times City");

    expect((await review(db, hoa.userId, minh.userId, "needs_discussion", "Let's talk about the radar")).ok).toBe(true);

    // Deleting Hoa's account (the superuser stands in for the service role, which has no
    // grant on auth.users here) cascades to her profile and clears the counselor link.
    await db.query("delete from auth.users where id = $1", [hoa.userId]);

    const rows = await attempt(db, "service", "select student_id, counselor_id, status, note from public.map_reviews");
    expect(rows.ok && rows.rows).toEqual([
      { student_id: minh.userId, counselor_id: null, status: "needs_discussion", note: "Let's talk about the radar" },
    ]);
  });
});
