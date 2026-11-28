import { describe, expect, it } from "vitest";
import type { Draft } from "./draft";
import { applyStep, decodeDraft, encodeDraft, nextStepFrom, showSavedReview } from "./draft";

describe("draft", () => {
  it("round trip and cleaning", () => {
    const draft = {
      interests: ["coding", "maths"],
      interestNotes: { coding: "games" },
      team: "build",
    };
    // A valid draft encoded then decoded comes back unchanged.
    expect(decodeDraft(encodeDraft(draft))).toEqual(draft);

    const cleaned = decodeDraft({
      interests: ["coding", "coding", "juggling", "music", "sport", "design"],
      team: "boss",
    });
    // interests: distinct known ids in order are coding, music, sport, design; max 3 keeps coding, music, sport.
    expect(cleaned.interests).toEqual(["coding", "music", "sport"]);
    // team "boss" is unknown, so the single question drops it.
    expect(cleaned.team).toBeUndefined();

    // "%%%" is not valid base64url, so it is unreadable and yields an empty draft.
    expect(decodeDraft("%%%")).toEqual({});
  });

  it("answering and moving", () => {
    const draft = applyStep({}, "interests", ["coding"], { "note-coding": " games " });
    // The note is trimmed: " games " -> "games".
    expect(draft.interests).toEqual(["coding"]);
    expect(draft.interestNotes).toEqual({ coding: "games" });

    // interests has one known choice within 1..3, so next moves from step 0 to 1.
    expect(nextStepFrom(0, "next", draft)).toBe(1);

    const incomplete = applyStep(draft, "strengths", [], {});
    // strengths is empty (below min 1), so next keeps the same step 1.
    expect(nextStepFrom(1, "next", incomplete)).toBe(1);

    // back from step 1 is max(1 - 1, 0) = 0.
    expect(nextStepFrom(1, "back", incomplete)).toBe(0);
  });

  it("last question to review", () => {
    const draft: Draft = {
      interests: ["coding"],
      strengths: ["analysis"],
      team: "build",
      style: "planner",
      values: ["impact"],
      goals: ["travel"],
    };
    // Step 5 is the last question (goals); a complete answer moves forward to "review".
    expect(nextStepFrom(5, "next", draft)).toBe("review");
  });
});

describe("showSavedReview", () => {
  it("shows saved answers unless the student is stepping through an edit", () => {
    expect(showSavedReview({})).toBe(true);
    expect(showSavedReview({ error: "save_failed" })).toBe(true);
    expect(showSavedReview({ step: "0", draft: "x" })).toBe(false);
    expect(showSavedReview({ step: "2" })).toBe(false);
  });
});
