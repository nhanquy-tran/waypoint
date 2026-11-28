import { describe, expect, it, vi } from "vitest";
import type { QuizAnswers } from "@waypoint/shared";
import type { StudentRepo } from "../data/student-repo";
import { regenerateMapAction } from "./student";

const answers: QuizAnswers = {
  interests: ["coding"],
  interestNotes: { coding: "games" },
  strengths: ["analysis"],
  team: "build",
  style: "planner",
  values: ["learning"],
  goals: ["tech-career"],
};

// regenerateMapAction reads only the saved answers from the repository.
function repoWith(quizAnswers: StudentRepo["quizAnswers"]): StudentRepo {
  return { quizAnswers } as unknown as StudentRepo;
}

describe("regenerateMapAction", () => {
  it("regenerate", async () => {
    const generate = vi.fn().mockResolvedValue(undefined);
    const repo = repoWith(vi.fn().mockResolvedValue({ ok: true, value: answers }));

    const result = await regenerateMapAction(repo, "vi", { generate });

    expect(generate).toHaveBeenCalledWith(answers, "vi");
    expect(result).toEqual({ ok: true, redirect: "/career-map" });
  });

  it("errors", async () => {
    const noAnswersGenerate = vi.fn().mockResolvedValue(undefined);
    const noAnswers = repoWith(vi.fn().mockResolvedValue({ ok: true, value: null }));
    const first = await regenerateMapAction(noAnswers, "en", { generate: noAnswersGenerate });

    const unavailable = repoWith(vi.fn().mockResolvedValue({ ok: false, error: "unavailable" }));
    const second = await regenerateMapAction(unavailable, "en", {
      generate: vi.fn().mockResolvedValue(undefined),
    });

    const throwingGenerate = vi.fn().mockRejectedValue(new Error("model down"));
    const withAnswers = repoWith(vi.fn().mockResolvedValue({ ok: true, value: answers }));
    const third = await regenerateMapAction(withAnswers, "en", { generate: throwingGenerate });

    expect(first).toEqual({ ok: false, error: "no_answers" });
    expect(noAnswersGenerate).not.toHaveBeenCalled();
    expect(second).toEqual({ ok: false, error: "unavailable" });
    expect(third).toEqual({ ok: false, error: "map_failed" });
  });
});
