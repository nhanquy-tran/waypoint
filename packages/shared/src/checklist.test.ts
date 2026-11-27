import { describe, expect, it } from "vitest";
import { gettingStarted, STEPS } from "./checklist";

describe("gettingStarted", () => {
  it("just signed in", () => {
    const result = gettingStarted({
      signedIn: true,
      profileComplete: false,
      quizDone: false,
      mapViewed: false,
      activitySaved: false,
    });

    expect(result.doneCount).toBe(1);
    expect(result.total).toBe(5);
    expect(result.next).toBe("profile");
  });

  it("steps done out of order", () => {
    const result = gettingStarted({
      signedIn: true,
      profileComplete: false,
      quizDone: true,
      mapViewed: false,
      activitySaved: true,
    });

    // signedIn, quizDone and activitySaved are the only true flags -> 3 done
    expect(result.doneCount).toBe(3);
    expect(result.next).toBe("profile");

    const quiz = result.steps.find((step) => step.id === "quiz");
    const careerMap = result.steps.find((step) => step.id === "career-map");
    expect(quiz?.done).toBe(true);
    expect(careerMap?.done).toBe(false);
  });

  it("all done", () => {
    const result = gettingStarted({
      signedIn: true,
      profileComplete: true,
      quizDone: true,
      mapViewed: true,
      activitySaved: true,
    });

    expect(result.doneCount).toBe(5);
    expect(result.next).toBeNull();
  });
});

describe("STEPS", () => {
  it("labels", () => {
    expect(STEPS.map((step) => step.id)).toEqual([
      "sign-in",
      "profile",
      "quiz",
      "career-map",
      "save-activity",
    ]);
    expect(STEPS).toHaveLength(5);

    for (const step of STEPS) {
      expect(step.label.en).not.toBe("");
      expect(step.label.vi).not.toBe("");
    }
  });
});
