import { describe, expect, it, vi } from "vitest";
import {
  buildRuleBasedMap,
  parseCareerMap,
  type CareerMap,
  type QuizAnswers,
} from "@waypoint/shared";
import { buildCareerMapPrompt, generateCareerMap, type Deps } from "./generate";

const answers: QuizAnswers = {
  interests: ["coding", "maths"],
  interestNotes: { coding: "I like making games" },
  strengths: ["technical", "analysis"],
  team: "build",
  style: "planner",
  values: ["independence"],
  goals: ["tech-career"],
};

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

function makeDeps(overrides: Partial<Deps> = {}): Deps {
  return {
    consumeMapQuota: vi.fn().mockResolvedValue(3),
    callModel: vi.fn().mockResolvedValue(""),
    saveMap: vi.fn().mockResolvedValue(undefined),
    log: vi.fn(),
    ...overrides,
  };
}

describe("generateCareerMap", () => {
  it("AI map with text around the JSON", async () => {
    const deps = makeDeps({
      consumeMapQuota: vi.fn().mockResolvedValue(2),
      callModel: vi
        .fn()
        .mockResolvedValue(`Here you go: ${JSON.stringify(validMap)}`),
    });

    const result = await generateCareerMap(deps, answers, "en");

    expect(deps.saveMap).toHaveBeenCalledTimes(1);
    expect(deps.saveMap).toHaveBeenCalledWith("ai", result.map);
    expect(result.source).toBe("ai");
    expect(result.map).toEqual(validMap);
    expect(parseCareerMap(result.map).ok).toBe(true);
  });

  it("quota exceeded", async () => {
    const deps = makeDeps({
      consumeMapQuota: vi
        .fn()
        .mockRejectedValue(new Error("ai_quota_exceeded")),
    });

    const result = await generateCareerMap(deps, answers, "en");

    expect(deps.callModel).not.toHaveBeenCalled();
    expect(deps.saveMap).toHaveBeenCalledWith(
      "rules",
      buildRuleBasedMap(answers, "en"),
    );
    expect(deps.log).toHaveBeenCalledWith("quota", expect.any(String));
    expect(result.source).toBe("rules");
  });

  it("model error and invalid output", async () => {
    const modelErrorDeps = makeDeps({
      consumeMapQuota: vi.fn().mockResolvedValue(2),
      callModel: vi.fn().mockRejectedValue(new Error("model down")),
    });

    const errorResult = await generateCareerMap(modelErrorDeps, answers, "en");

    // Two themes is not a valid CareerMap, so parseCareerMap fails.
    const twoThemeText = JSON.stringify({
      summary: "two themes only",
      themes: [
        {
          rank: 1,
          id: "technology",
          title: "Technology",
          why: "You enjoy coding.",
          subjects: ["Maths"],
          technicalSkills: ["Coding"],
          softSkills: ["Logic"],
          axes: ["Technical"],
        },
        {
          rank: 2,
          id: "stem-engineering",
          title: "Engineering",
          why: "You enjoy science.",
          subjects: ["Physics"],
          technicalSkills: ["Formulas"],
          softSkills: ["Patience"],
          axes: ["Analytical"],
        },
      ],
    });

    const invalidDeps = makeDeps({
      consumeMapQuota: vi.fn().mockResolvedValue(2),
      callModel: vi.fn().mockResolvedValue(twoThemeText),
    });

    const invalidResult = await generateCareerMap(invalidDeps, answers, "en");

    const rulesMap = buildRuleBasedMap(answers, "en");
    expect(errorResult.source).toBe("rules");
    expect(errorResult.map).toEqual(rulesMap);
    expect(modelErrorDeps.saveMap).toHaveBeenCalledWith("rules", rulesMap);

    expect(invalidResult.source).toBe("rules");
    expect(invalidResult.map).toEqual(rulesMap);
    expect(invalidDeps.saveMap).toHaveBeenCalledWith("rules", rulesMap);

    expect(modelErrorDeps.log).toHaveBeenCalledWith(
      "model_error",
      expect.any(String),
    );
    expect(invalidDeps.log).toHaveBeenCalledWith(
      "invalid_output",
      expect.any(String),
    );

    // The model's raw text never appears in a log detail.
    for (const dep of [modelErrorDeps, invalidDeps]) {
      for (const [, detail] of vi.mocked(dep.log).mock.calls) {
        expect(detail).not.toContain(twoThemeText);
        expect(detail).not.toContain("two themes");
      }
    }
  });

  it("storage fails", async () => {
    const deps = makeDeps({
      consumeMapQuota: vi.fn().mockResolvedValue(2),
      callModel: vi
        .fn()
        .mockResolvedValue(`Here you go: ${JSON.stringify(validMap)}`),
      saveMap: vi.fn().mockRejectedValue(new Error("db down")),
    });

    await expect(generateCareerMap(deps, answers, "en")).rejects.toThrow(
      "db down",
    );
  });
});

describe("buildCareerMapPrompt", () => {
  it("prompt contents", () => {
    const promptAnswers: QuizAnswers = {
      interests: ["coding"],
      interestNotes: { coding: "games" },
      strengths: ["technical"],
      team: "build",
      style: "planner",
      values: ["independence"],
      goals: ["tech-career"],
    };

    const prompt = buildCareerMapPrompt(promptAnswers, "vi");

    expect(prompt.user).toContain("coding");
    expect(prompt.user).toContain("games");
    expect(prompt.system.toLowerCase()).toContain("json");
    expect(prompt.system.toLowerCase()).toContain("vietnamese");
    expect(prompt.system).not.toContain("@");
    expect(prompt.user).not.toContain("@");
  });
});
