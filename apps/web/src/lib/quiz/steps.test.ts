import { describe, expect, it } from "vitest";
import { QUESTIONS } from "@waypoint/shared";
import { canContinue, toggleOption } from "./steps";

const interests = QUESTIONS.find((q) => q.id === "interests")!;
const team = QUESTIONS.find((q) => q.id === "team")!;

describe("steps", () => {
  it("multi and single questions", () => {
    // interests: multi, max 3, already at the maximum; team: single.
    const afterDesign = toggleOption(interests, ["coding", "maths", "music"], "design");
    expect(afterDesign).toEqual(["coding", "maths", "music"]);

    const afterMaths = toggleOption(interests, afterDesign, "maths");
    expect(afterMaths).toEqual(["coding", "music"]);

    const afterIdeas = toggleOption(team, ["plan"], "ideas");
    expect(afterIdeas).toEqual(["ideas"]);

    // 3, 2 and 1 known options are all within 1..max; an empty list is below the minimum.
    expect(canContinue(interests, afterDesign)).toBe(true);
    expect(canContinue(interests, afterMaths)).toBe(true);
    expect(canContinue(team, afterIdeas)).toBe(true);
    expect(canContinue(interests, [])).toBe(false);
    expect(canContinue(team, [])).toBe(false);
  });
});
