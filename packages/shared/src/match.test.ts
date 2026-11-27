import { describe, expect, it } from "vitest";
import { matchScores } from "./match";

describe("matchScores", () => {
  const A = {
    themes: ["technology", "stem-engineering", "business"],
    interests: ["coding", "maths"],
    shape: {
      Analytical: 1,
      Technical: 1,
      Creative: 0,
      Communication: 0.2,
      Leadership: 0,
      Collaboration: 0.4,
    },
  };

  const B = {
    themes: ["technology", "arts-creative", "business"],
    interests: ["coding", "design"],
    shape: {
      Creative: 1,
      Communication: 0.8,
      Analytical: 0.3,
      Technical: 0.6,
      Leadership: 0.2,
      Collaboration: 0.5,
    },
  };

  it("two different students", () => {
    // themes: |∩|=2 (technology, business), |∪|=4 → jaccard 0.5
    // interests: |∩|=1 (coding), |∪|=3 → jaccard 1/3
    // similar = round(100 × (0.6×0.5 + 0.4×1/3)) = round(43.33) = 43
    // A gaps: Creative, Communication, Leadership, Collaboration; B covers 3 of 4 → 0.75
    // B gaps: Analytical, Leadership; A covers 1 of 2 → 0.5
    // complementary = round(100 × (0.75 + 0.5) / 2) = round(62.5) = 63
    expect(matchScores(A, B)).toEqual({ similar: 43, complementary: 63 });
    expect(matchScores(B, A)).toEqual({ similar: 43, complementary: 63 });
  });

  it("the same student twice", () => {
    // identical sets → both Jaccards 1; similar = round(100 × (0.6×1 + 0.4×1)) = 100
    // A's own gap axes are all below 0.5, so A covers none of its own gaps → complementary 0
    expect(matchScores(A, A)).toEqual({ similar: 100, complementary: 0 });
  });

  it("empty profiles", () => {
    const empty = { themes: [], interests: [], shape: {} };
    // both sets empty → jaccard 0 → similar 0; no gaps → complementary 0
    expect(matchScores(empty, empty)).toEqual({ similar: 0, complementary: 0 });
  });
});
