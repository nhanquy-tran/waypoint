import { describe, expect, it } from "vitest";
import { attempt, createDb, createUser } from "./harness";

describe("ai daily limits", () => {
  it("first uses return what is left", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");

    // map limit is 3: 3 - 1 = 2 remaining
    const map1 = await attempt(db, { user: minh.userId }, "select public.consume_ai_quota('map') as remaining");
    expect(map1.ok && map1.rows).toEqual([{ remaining: 2 }]);

    // map limit is 3: 3 - 2 = 1 remaining
    const map2 = await attempt(db, { user: minh.userId }, "select public.consume_ai_quota('map') as remaining");
    expect(map2.ok && map2.rows).toEqual([{ remaining: 1 }]);

    // chat limit is 30: 30 - 1 = 29 remaining
    const chat = await attempt(db, { user: minh.userId }, "select public.consume_ai_quota('chat') as remaining");
    expect(chat.ok && chat.rows).toEqual([{ remaining: 29 }]);

    const remaining = await attempt(db, { user: minh.userId }, "select * from public.ai_quota_remaining()");
    expect(remaining.ok && remaining.rows).toEqual([
      { kind: "chat", remaining: 29 },
      { kind: "map", remaining: 1 },
    ]);
  });

  it("the fourth career map today is refused", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");

    // map limit is 3, so the first three calls return 2, 1, 0 remaining
    for (const expected of [2, 1, 0]) {
      const res = await attempt(db, { user: minh.userId }, "select public.consume_ai_quota('map') as remaining");
      expect(res.ok && res.rows).toEqual([{ remaining: expected }]);
    }

    const fourth = await attempt(db, { user: minh.userId }, "select public.consume_ai_quota('map') as remaining");
    expect(fourth.ok).toBe(false);
    if (!fourth.ok) {
      expect(fourth.code).toBe("P0001");
      expect(fourth.message).toContain("ai_quota_exceeded");
    }

    const rows = await db.query<{ count: number }>(
      "select count from public.ai_usage where user_id = $1 and kind = 'map'",
      [minh.userId],
    );
    expect(rows.rows).toEqual([{ count: 3 }]);
  });

  it("limits are per student and per kind", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");

    for (let i = 0; i < 3; i++) {
      await attempt(db, { user: minh.userId }, "select public.consume_ai_quota('map') as remaining");
    }

    // Lan's own map quota is untouched: 3 - 1 = 2 remaining
    const lanMap = await attempt(db, { user: lan.userId }, "select public.consume_ai_quota('map') as remaining");
    expect(lanMap.ok && lanMap.rows).toEqual([{ remaining: 2 }]);

    // Minh's chat quota is separate from their exhausted map quota: 30 - 1 = 29 remaining
    const minhChat = await attempt(db, { user: minh.userId }, "select public.consume_ai_quota('chat') as remaining");
    expect(minhChat.ok && minhChat.rows).toEqual([{ remaining: 29 }]);
  });

  it("no direct writes and no peeking", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");

    await attempt(db, { user: minh.userId }, "select public.consume_ai_quota('chat') as remaining");
    await attempt(db, { user: lan.userId }, "select public.consume_ai_quota('chat') as remaining");

    const select = await attempt(db, { user: minh.userId }, "select user_id, kind, count from public.ai_usage");
    expect(select.ok && select.rows).toEqual([{ user_id: minh.userId, kind: "chat", count: 1 }]);

    const update = await attempt(db, { user: minh.userId }, "update public.ai_usage set count = 0");
    expect(update.ok).toBe(false);
    if (!update.ok) expect(update.code).toBe("42501");
  });

  it("anonymous caller and unknown kind", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");

    const anon = await attempt(db, "anon", "select public.consume_ai_quota('chat') as remaining");
    expect(anon.ok).toBe(false);
    if (!anon.ok) expect(anon.code).toBe("42501");

    const unknown = await attempt(db, { user: minh.userId }, "select public.consume_ai_quota('image') as remaining");
    expect(unknown.ok).toBe(false);
    if (!unknown.ok) expect(unknown.code).toBe("22023");

    const rows = await db.query<{ n: number }>("select count(*)::int as n from public.ai_usage");
    expect(rows.rows).toEqual([{ n: 0 }]);
  });
});
