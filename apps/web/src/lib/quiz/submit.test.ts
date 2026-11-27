import { describe, expect, it, vi } from "vitest";
import type { CareerMap, QuizAnswers } from "@waypoint/shared";
import { submitQuiz, type Deps } from "./submit";

const validMap: CareerMap = {
  summary: "You like building and solving problems.",
  themes: [
    {
      rank: 1,
      id: "technology",
      title: "Technology & Software",
      why: "You enjoy coding and maths.",
      subjects: ["Computer Science", "Maths"],
      technicalSkills: ["Writing code", "Building apps"],
      softSkills: ["Problem solving", "Logical thinking"],
      axes: ["Technical", "Analytical"],
    },
    {
      rank: 2,
      id: "stem-engineering",
      title: "Science & Engineering",
      why: "You enjoy science and experiments.",
      subjects: ["Physics", "Chemistry"],
      technicalSkills: ["Designing experiments", "Using formulas"],
      softSkills: ["Attention to detail"],
      axes: ["Analytical"],
    },
    {
      rank: 3,
      id: "arts-creative",
      title: "Arts & Creative Work",
      why: "You like design and making things.",
      subjects: ["Art", "Design"],
      technicalSkills: ["Drawing", "Digital design"],
      softSkills: ["Imagination"],
      axes: ["Creative"],
    },
  ],
};

// validateAnswers trims the note `"  games  "` to `games`; submitQuiz must
// save and map the normalised answers, not the raw input.
const validInput = {
  interests: ["coding"],
  interestNotes: { coding: "  games  " },
  strengths: ["analysis"],
  team: "build",
  style: "planner",
  values: ["learning"],
  goals: ["tech-career"],
};

const normalised: QuizAnswers = {
  interests: ["coding"],
  interestNotes: { coding: "games" },
  strengths: ["analysis"],
  team: "build",
  style: "planner",
  values: ["learning"],
  goals: ["tech-career"],
};

const rulesResult = { source: "rules" as const, map: validMap };

function makeDeps(overrides: Partial<Deps> = {}): Deps {
  return {
    saveAnswers: vi.fn().mockResolvedValue(undefined),
    generate: vi.fn().mockResolvedValue(rulesResult),
    ...overrides,
  };
}

describe("submitQuiz", () => {
  it("successful submit", async () => {
    const deps = makeDeps();

    const result = await submitQuiz(deps, validInput, "vi");

    expect(deps.saveAnswers).toHaveBeenCalledWith(normalised);
    expect(deps.generate).toHaveBeenCalledWith(normalised, "vi");
    expect(result).toEqual({ ok: true, source: "rules", map: validMap });
  });

  it("invalid answers", async () => {
    const deps = makeDeps();
    // Four interests exceed the maximum of three, so validateAnswers reports
    // too_many and submitQuiz stops before saving or generating.
    // The scenario gives only "answers with four interests"; drop the note so
    // the result is exactly the `interests: too_many` the scenario names.
    const input = {
      ...validInput,
      interests: ["coding", "maths", "science", "music"],
      interestNotes: {},
    };

    const result = await submitQuiz(deps, input, "en");

    expect(result).toEqual({ ok: false, errors: { interests: "too_many" } });
    expect(deps.saveAnswers).not.toHaveBeenCalled();
    expect(deps.generate).not.toHaveBeenCalled();
  });

  it("save fails", async () => {
    const deps = makeDeps({
      saveAnswers: vi.fn().mockRejectedValue(new Error("db down")),
    });

    const result = await submitQuiz(deps, validInput, "en");

    expect(result).toEqual({ ok: false, error: "save_failed" });
    expect(deps.generate).not.toHaveBeenCalled();
  });

  it("map fails", async () => {
    const deps = makeDeps({
      generate: vi.fn().mockRejectedValue(new Error("ai down")),
    });

    const result = await submitQuiz(deps, validInput, "en");

    expect(result).toEqual({ ok: false, error: "map_failed" });
    expect(deps.saveAnswers).toHaveBeenCalledTimes(1);
  });
});
