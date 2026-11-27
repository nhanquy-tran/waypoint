import { describe, expect, it } from "vitest";
import { QUESTIONS, validateAnswers } from "./quiz";

describe("quiz", () => {
  it("question order, option counts and labels", () => {
    expect(QUESTIONS.map((q) => q.id)).toEqual([
      "interests",
      "strengths",
      "team",
      "style",
      "values",
      "goals",
    ]);

    expect(QUESTIONS.map((q) => q.options.length)).toEqual([12, 12, 5, 4, 8, 8]);

    const coding = QUESTIONS.find((q) => q.id === "interests")?.options.find(
      (o) => o.id === "coding",
    );
    expect(coding?.label.en).toBe("Technology & Coding");

    const labels: string[] = [];
    for (const question of QUESTIONS) {
      labels.push(question.label.en, question.label.vi);
      for (const option of question.options) {
        labels.push(option.label.en, option.label.vi);
      }
    }
    expect(labels.every((label) => label.trim().length > 0)).toBe(true);
  });

  it("valid answers with a note", () => {
    const result = validateAnswers({
      interests: ["coding", "maths"],
      interestNotes: { coding: "  games  ", maths: " " },
      strengths: ["analysis"],
      team: "build",
      style: "planner",
      values: ["learning", "income"],
      goals: ["tech-career"],
    });

    expect(result).toEqual({
      ok: true,
      value: {
        interests: ["coding", "maths"],
        interestNotes: { coding: "games" },
        strengths: ["analysis"],
        team: "build",
        style: "planner",
        values: ["learning", "income"],
        goals: ["tech-career"],
      },
    });
  });

  it("limits and unknown options", () => {
    const result = validateAnswers({
      interests: ["maths", "science", "writing", "history"], // 4 interests: one over the 1–3 limit
      strengths: ["analysis", "analysis"], // same option twice
      team: "boss", // not a known team option
      values: [], // empty multi
      goals: ["travel"],
    });

    if (result.ok) throw new Error("expected validation to fail");
    expect(result.errors).toEqual({
      interests: "too_many",
      strengths: "duplicate",
      team: "unknown_option",
      style: "required",
      values: "required",
    });
    expect(result.errors.goals).toBeUndefined();
  });

  it("a note on an interest that was not chosen", () => {
    const result = validateAnswers({
      interests: ["music"],
      interestNotes: { sport: "I play football" },
      strengths: ["analysis"],
      team: "build",
      style: "planner",
      values: ["learning"],
      goals: ["tech-career"],
    });

    if (result.ok) throw new Error("expected validation to fail");
    expect(result.errors).toEqual({ interestNotes: "invalid" });
  });

  it("input that is not an object", () => {
    const result = validateAnswers("hello");

    if (result.ok) throw new Error("expected validation to fail");
    expect(result.errors).toEqual({
      interests: "required",
      strengths: "required",
      team: "required",
      style: "required",
      values: "required",
      goals: "required",
    });
  });
});
