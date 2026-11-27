import { describe, expect, it } from "vitest";
import { attempt, createDb, createUser } from "./harness";

type Db = Parameters<typeof attempt>[0];

type Overview = {
  usersByRole: { student: number; counselor: number; partner: number; admin: number };
  quizzes: number;
  maps: { total: number; today: number; week: number };
  connections: number;
  pendingRequests: number;
  aiUsesToday: number;
};

// A career map only needs the shape the table checks; admin_overview counts maps, not themes.
const MAP_JSON = JSON.stringify({ themes: [] });

function answers(): string {
  return JSON.stringify({
    interests: ["coding"],
    strengths: ["focus"],
    team: "solo",
    style: "hands-on",
    values: ["curiosity"],
    goals: ["explore"],
  });
}

async function addQuiz(db: Db, userId: string): Promise<void> {
  await db.query("insert into public.quiz_responses (user_id, answers) values ($1, $2::jsonb)", [
    userId,
    answers(),
  ]);
}

// daysAgo 0 = today, 3 = three days ago, 10 = ten days ago, all at the current time (UTC).
async function addMap(db: Db, userId: string, daysAgo: number): Promise<void> {
  await db.query(
    "insert into public.career_maps (user_id, source, map, created_at) values ($1, 'ai', $2::jsonb, now() - make_interval(days => $3::int))",
    [userId, MAP_JSON, daysAgo],
  );
}

async function addIntroRequest(
  db: Db,
  senderId: string,
  recipientId: string,
  status: "pending" | "accepted",
): Promise<void> {
  await db.query(
    "insert into public.intro_requests (sender_id, recipient_id, topic, message, status, answered_at) values ($1, $2, 'Science fair', '', $3, case when $3 = 'accepted' then now() else null end)",
    [senderId, recipientId, status],
  );
}

async function addAiUse(db: Db, userId: string, kind: "chat" | "map", count: number): Promise<void> {
  await db.query(
    "insert into public.ai_usage (user_id, day, kind, count) values ($1, (now() at time zone 'utc')::date, $2, $3)",
    [userId, kind, count],
  );
}

function callOverview(db: Db, as: { user: string } | "anon") {
  return attempt(db, as, "select public.admin_overview() as overview");
}

describe("admin overview", () => {
  it("a small system", async () => {
    const db = await createDb();
    const an = await createUser(db, "An", "admin");
    const hoa = await createUser(db, "Hoa", "counselor");
    const minh = await createUser(db, "Minh");
    const lan = await createUser(db, "Lan");
    const tuan = await createUser(db, "Tuan");

    // Minh has quiz answers.
    await addQuiz(db, minh.userId);

    // Maps: Minh has one today and one 10 days ago; Lan has one 3 days ago.
    await addMap(db, minh.userId, 0);
    await addMap(db, minh.userId, 10);
    await addMap(db, lan.userId, 3);

    // Intro requests: Minh -> Lan accepted; Lan -> Tuan still pending.
    await addIntroRequest(db, minh.userId, lan.userId, "accepted");
    await addIntroRequest(db, lan.userId, tuan.userId, "pending");

    // AI use today: Minh used 2 chats and 1 map.
    await addAiUse(db, minh.userId, "chat", 2);
    await addAiUse(db, minh.userId, "map", 1);

    const res = await callOverview(db, { user: an.userId });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    const overview = res.rows[0].overview as Overview;

    // usersByRole: 3 students (Minh, Lan, Tuan), 1 counselor (Hoa), 0 partners, 1 admin (An).
    expect(overview.usersByRole).toEqual({ student: 3, counselor: 1, partner: 0, admin: 1 });
    // quizzes: one quiz_responses row (Minh only).
    expect(overview.quizzes).toBe(1);
    // maps: 3 total (Minh x2 + Lan x1); 1 today (Minh); 2 in the last 7 days (today + 3 days ago, not 10 days ago).
    expect(overview.maps).toEqual({ total: 3, today: 1, week: 2 });
    // connections: 1 accepted intro request; pendingRequests: 1 pending one.
    expect(overview.connections).toBe(1);
    expect(overview.pendingRequests).toBe(1);
    // aiUsesToday: 2 chats + 1 map = 3.
    expect(overview.aiUsesToday).toBe(3);
  });

  it("refused callers", async () => {
    const db = await createDb();
    const hoa = await createUser(db, "Hoa", "counselor");
    const minh = await createUser(db, "Minh");

    // A counselor is not an admin.
    const counselor = await callOverview(db, { user: hoa.userId });
    expect(counselor.ok).toBe(false);
    if (!counselor.ok) expect(counselor.code).toBe("42501");

    // A student is not an admin.
    const student = await callOverview(db, { user: minh.userId });
    expect(student.ok).toBe(false);
    if (!student.ok) expect(student.code).toBe("42501");

    // A signed-out caller has no execute grant.
    const anon = await callOverview(db, "anon");
    expect(anon.ok).toBe(false);
    if (!anon.ok) expect(anon.code).toBe("42501");
  });
});
