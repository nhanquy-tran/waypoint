import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { attempt, asService, createDb, createUser, MIGRATIONS_DIR } from "./harness";

// The seed migration is the one whose content lists the example activities; finding it by
// content avoids hard-coding the build-time timestamp in its filename.
function seedMigrationSql(): string {
  const file = readdirSync(MIGRATIONS_DIR)
    .sort()
    .find((f) => f.endsWith(".sql") && readFileSync(join(MIGRATIONS_DIR, f), "utf8").includes("Build a Weather Station"));
  if (!file) throw new Error("seed migration for the example activities not found");
  return readFileSync(join(MIGRATIONS_DIR, file), "utf8");
}

describe("example activities", () => {
  it("seeded catalogue", async () => {
    const db = await createDb();
    const minh = await createUser(db, "Minh");

    // The catalogue is read through the student role, not the service role, so RLS applies.
    const read = await attempt(
      db,
      { user: minh.userId },
      `select
         count(*)::int as total,
         count(*) filter (where is_example)::int as examples,
         count(*) filter (where title = 'Reading Buddies' and category = 'service')::int as reading_buddies,
         count(*) filter (where char_length(summary) between 1 and 200)::int as valid_summaries,
         count(*) filter (where cardinality(skills) between 2 and 3)::int as valid_skills
       from public.activities`,
    );
    expect(read.ok).toBe(true);
    if (!read.ok) return;
    // 12 rows from the design; every one is an example with a 1..200 summary and 2 or 3 skills.
    expect(read.rows[0]).toEqual({
      total: 12,
      examples: 12,
      reading_buddies: 1,
      valid_summaries: 12,
      valid_skills: 12,
    });
  });

  it("running the seed twice", async () => {
    const db = await createDb();

    // Re-running the migration as the service role must add nothing: each insert is guarded
    // by "where not exists", so the count stays at 12.
    await asService(db, async () => {
      await db.exec(seedMigrationSql());
    });

    const count = await attempt(db, "service", "select count(*)::int as n from public.activities");
    expect(count.ok && count.rows).toEqual([{ n: 12 }]);
  });
});
