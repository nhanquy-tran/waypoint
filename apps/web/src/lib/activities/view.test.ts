import { describe, expect, it, vi } from "vitest";
import {
  activityAction,
  filterActivities,
  type Activity,
  type SavedStatus,
} from "./view";

const activities: Activity[] = [
  {
    id: "a1",
    title: "Number Puzzles Club",
    summary: "Puzzles and patterns.",
    category: "academic",
    commitment: "Weekly",
    skills: ["Maths"],
    isExample: false,
  },
  {
    id: "a2",
    title: "Reading Buddies",
    summary: "Read with younger students.",
    category: "service",
    commitment: "Termly",
    skills: ["Reading"],
    isExample: false,
  },
  {
    id: "a3",
    title: "School App Jam",
    summary: "Build a small app.",
    category: "tech",
    commitment: "One afternoon",
    skills: ["Coding"],
    isExample: false,
  },
];

const saved: Record<string, SavedStatus> = {
  a2: "completed",
  a3: "saved",
};

describe("filterActivities", () => {
  it("tabs and search", () => {
    // "  club " trims to "club"; only "Number Puzzles Club" contains it, ignoring case.
    expect(filterActivities(activities, saved, "all", "  club ")).toEqual([activities[0]]);

    // The completed tab keeps only Reading Buddies.
    expect(filterActivities(activities, saved, "completed", "")).toEqual([activities[1]]);

    // The in_progress tab matches nothing.
    expect(filterActivities(activities, saved, "in_progress", "")).toEqual([]);

    // The all tab with no query keeps everything in the original order.
    expect(filterActivities(activities, saved, "all", "")).toEqual(activities);
  });
});

describe("activityAction", () => {
  it("action outcomes", async () => {
    const dup = Object.assign(new Error("duplicate save"), { code: "23505" });
    const save = vi.fn().mockRejectedValue(dup);
    const setStatus = vi.fn().mockResolvedValue(undefined);
    const remove = vi.fn().mockRejectedValue(new Error("db down"));
    const deps = { save, setStatus, remove };

    // A save that rejects with code 23505 reports already_saved.
    expect(await activityAction(deps, { kind: "save", id: "a1" })).toEqual({
      ok: false,
      error: "already_saved",
    });

    // A status outside the three reports invalid without touching setStatus.
    expect(
      await activityAction(deps, { kind: "status", id: "a2", status: "done" }),
    ).toEqual({ ok: false, error: "invalid" });
    expect(setStatus).not.toHaveBeenCalled();

    // A valid status reports ok and delegates to setStatus.
    expect(await activityAction(deps, { kind: "status", id: "a2", status: "completed" })).toEqual({
      ok: true,
    });
    expect(setStatus).toHaveBeenCalledWith("a2", "completed");

    // A remove that rejects with a non-23505 error reports failed.
    expect(await activityAction(deps, { kind: "remove", id: "a1" })).toEqual({
      ok: false,
      error: "failed",
    });

    // An unknown kind reports invalid.
    expect(await activityAction(deps, { kind: "explode", id: "a1" })).toEqual({
      ok: false,
      error: "invalid",
    });
  });
});
