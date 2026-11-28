import { describe, expect, it, vi } from "vitest";
import type { QuizAnswers } from "@waypoint/shared";
import type { StudentRepo } from "../data/student-repo";
import { regenerateMapAction, regenerateMapDeps, RegenerateFallback } from "./student";

// Gate fix (#161 review): regenerating never replaces a map with the rule-based fallback.
const answers: QuizAnswers = {
  interests: ["coding"], interestNotes: {}, strengths: ["analysis"], team: "build",
  style: "planner", values: ["learning"], goals: ["tech-career"],
};

describe("regenerate without fallback", () => {
  it("at the daily limit nothing is saved and the reason is quota", async () => {
    const saveMap = vi.fn();
    const repo = {
      quizAnswers: vi.fn().mockResolvedValue({ ok: true, value: answers }),
      consumeQuota: vi.fn().mockResolvedValue({ ok: false, error: "quota" }),
      saveMap,
    } as unknown as StudentRepo;

    const result = await regenerateMapAction(repo, "en", regenerateMapDeps(repo));

    expect(saveMap).not.toHaveBeenCalled();
    expect(result).toEqual({ ok: false, error: "quota" });
  });

  it("other fallback reasons become ai_unavailable", async () => {
    const repo = { quizAnswers: vi.fn().mockResolvedValue({ ok: true, value: answers }) } as unknown as StudentRepo;
    const generate = vi.fn().mockRejectedValue(new RegenerateFallback("model_error"));

    expect(await regenerateMapAction(repo, "en", { generate })).toEqual({ ok: false, error: "ai_unavailable" });
  });
});
