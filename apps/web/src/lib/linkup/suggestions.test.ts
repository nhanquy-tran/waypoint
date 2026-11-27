import { describe, expect, it } from "vitest";
import { rankSuggestions, type Peer } from "./suggestions";

describe("rankSuggestions", () => {
  const me = {
    themes: ["technology", "stem-engineering", "business"],
    interests: ["coding", "maths"],
    shape: {
      Analytical: 1,
      Creative: 0,
      Communication: 0,
      Leadership: 0,
      Technical: 1,
      Collaboration: 0,
    },
  };

  const an: Peer = {
    userId: "an",
    displayName: "An",
    campus: "Hanoi",
    grade: "10",
    lookingFor: "A study group",
    project: "Robotics",
    interests: ["coding", "maths"],
    strengths: ["analysis", "technical"],
    themes: ["technology", "stem-engineering", "business"],
    shape: {
      Analytical: 1,
      Creative: 0,
      Communication: 0,
      Leadership: 0,
      Technical: 1,
      Collaboration: 0,
    },
  };

  const binh: Peer = {
    userId: "binh",
    displayName: "Binh",
    campus: "Hanoi",
    grade: "10",
    lookingFor: "A designer",
    project: "School magazine",
    interests: ["design"],
    strengths: ["creativity", "communication"],
    themes: ["arts-creative", "media-communication", "education-social"],
    shape: {
      Analytical: 0,
      Creative: 1,
      Communication: 1,
      Leadership: 0,
      Technical: 0,
      Collaboration: 0,
    },
  };

  const chi: Peer = {
    userId: "chi",
    displayName: "Chi",
    campus: "Hanoi",
    grade: "11",
    lookingFor: "Anything",
    project: "",
    interests: [],
    strengths: [],
    themes: [],
    shape: {
      Analytical: 0,
      Creative: 0,
      Communication: 0,
      Leadership: 0,
      Technical: 0,
      Collaboration: 0,
    },
  };

  it("two lists from the same peers", () => {
    // An mirrors me, so similar = 100 (kept) and complementary = 0 (dropped).
    // Binh shares nothing but covers two of my four gaps and I cover two of his:
    // complementary = round(100 × (0.5 + 0.5) / 2) = 50.
    // Chi shares nothing and has an all-zero shape, so similar = 0 and
    // complementary = round(100 × (0 + 2/6) / 2) = 17.
    const similar = rankSuggestions(me, [an, binh, chi], "similar");
    expect(similar.map((peer) => peer.displayName)).toEqual(["An"]);

    const complementary = rankSuggestions(me, [an, binh, chi], "complementary");
    expect(complementary[0].displayName).toBe("Binh");
    expect(complementary.map((peer) => peer.displayName)).not.toContain("An");
  });
});
