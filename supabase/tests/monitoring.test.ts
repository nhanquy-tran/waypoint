import { describe, expect, it } from "vitest";
import { attempt, createDb, createUser } from "./harness";

type Db = Parameters<typeof attempt>[0];

// Seeds ai_usage directly; the superuser connection stands in for the server/setup path.
// dayExpr is a SQL expression resolving to a date, so "today" and "yesterday" use the same
// UTC clock the ai_usage_daily() function uses.
async function addAiUse(
  db: Db,
  userId: string,
  dayExpr: string,
  kind: "chat" | "map",
  count: number,
): Promise<void> {
  await db.query(
    `insert into public.ai_usage (user_id, day, kind, count) values ($1, ${dayExpr}, $2, $3)`,
    [userId, kind, count],
  );
}

describe("monitoring", () => {
  it("repeats and redaction", async () => {
    const db = await createDb();

    // The same ai message twice: the email is replaced and the repeat upserts the count.
    await attempt(db, "service", "select public.log_error('ai', 'timeout for minh@school.edu.vn')");
    await attempt(db, "service", "select public.log_error('ai', 'timeout for minh@school.edu.vn')");
    // A 10-digit phone run is replaced too.
    await attempt(db, "service", "select public.log_error('server', 'call 0901234567 failed')");

    const rows = await db.query<{ source: string; message: string; count: number }>(
      "select source, message, count from public.error_log order by source",
    );
    expect(rows.rows).toEqual([
      { source: "ai", message: "timeout for [removed]", count: 2 },
      { source: "server", message: "call [removed] failed", count: 1 },
    ]);
  });

  it("refused callers and sources", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");

    // Everyone but service_role has no execute grant.
    const student = await attempt(db, { user: minh.userId }, "select public.log_error('server', 'x')");
    expect(student.ok).toBe(false);
    if (!student.ok) expect(student.code).toBe("42501");

    // An unknown source is refused even for the service role.
    const badSource = await attempt(db, "service", "select public.log_error('browser', 'x')");
    expect(badSource.ok).toBe(false);
    if (!badSource.ok) expect(badSource.code).toBe("22023");
  });

  it("two days of use", async () => {
    const db = await createDb();
    const an = await createUser(db, "An", "admin");
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");

    // Minh: 3 chats and 1 map today, 1 map yesterday. Lan: 2 chats today.
    await addAiUse(db, minh.userId, "(now() at time zone 'utc')::date", "chat", 3);
    await addAiUse(db, minh.userId, "(now() at time zone 'utc')::date", "map", 1);
    await addAiUse(db, minh.userId, "((now() at time zone 'utc')::date - 1)", "map", 1);
    await addAiUse(db, lan.userId, "(now() at time zone 'utc')::date", "chat", 2);

    // The same UTC calendar the function and the seed above use, for exact day matching.
    const days = await db.query<{ today: string; yesterday: string }>(
      "select (now() at time zone 'utc')::date as today, ((now() at time zone 'utc')::date - 1) as yesterday",
    );

    const res = await attempt(db, { user: an.userId }, "select * from public.ai_usage_daily()");
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    // 14 UTC days including today, newest first.
    expect(res.rows).toHaveLength(14);
    // Today: 3 (Minh) + 2 (Lan) chats, 1 map (Minh), 2 distinct students.
    expect(res.rows[0]).toEqual({ day: days.rows[0].today, chats: 5, maps: 1, students: 2 });
    // Yesterday: no chats, 1 map (Minh), 1 distinct student.
    expect(res.rows[1]).toEqual({ day: days.rows[0].yesterday, chats: 0, maps: 1, students: 1 });
    // The remaining 12 days have no use.
    for (const row of res.rows.slice(2)) {
      expect(row).toMatchObject({ chats: 0, maps: 0, students: 0 });
    }

    // A student cannot call it.
    const student = await attempt(db, { user: minh.userId }, "select * from public.ai_usage_daily()");
    expect(student.ok).toBe(false);
    if (!student.ok) expect(student.code).toBe("42501");

    // A student sees no error-log rows.
    const errlog = await attempt(db, { user: minh.userId }, "select * from public.error_log");
    expect(errlog.ok).toBe(true);
    if (errlog.ok) expect(errlog.rows).toEqual([]);
  });
});
