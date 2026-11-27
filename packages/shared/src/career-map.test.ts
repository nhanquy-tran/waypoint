import { describe, expect, it } from "vitest";
import { parseCareerMap } from "./career-map";

function makeTheme(rank: 1 | 2 | 3, id: string) {
  return {
    rank,
    id,
    title: "A real career",
    why: "It suits your strengths.",
    subjects: ["maths"],
    technicalSkills: ["coding"],
    softSkills: ["teamwork"],
    axes: ["Analytical"],
  };
}

function makeValidMap() {
  return {
    summary: "You like building things.",
    themes: [
      makeTheme(1, "data-scientist"),
      makeTheme(2, "product-manager"),
      makeTheme(3, "creative-maker"),
    ],
  };
}

describe("parseCareerMap", () => {
  it("valid map given out of order with an extra key", () => {
    const result = parseCareerMap({
      summary: "  You like building things.  ",
      model: "gpt-4",
      themes: [
        makeTheme(3, "creative-maker"),
        makeTheme(1, "data-scientist"),
        makeTheme(2, "product-manager"),
      ],
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    // summary trimmed to "You like building things." (spaces removed)
    expect(result.value.summary).toBe("You like building things.");
    expect(result.value.themes.map((theme) => theme.rank)).toEqual([1, 2, 3]);
    expect("model" in result.value).toBe(false);
  });

  it("wrong number of themes", () => {
    const map = makeValidMap();
    map.themes = [makeTheme(1, "data-scientist"), makeTheme(2, "product-manager")];

    const result = parseCareerMap(map);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toContain("themes");
  });

  it("duplicate rank, bad id and unknown axis", () => {
    const duplicateRank = {
      ...makeValidMap(),
      themes: [
        makeTheme(1, "data-scientist"),
        makeTheme(1, "product-manager"),
        makeTheme(3, "creative-maker"),
      ],
    };

    const badId = {
      ...makeValidMap(),
      themes: [
        makeTheme(1, "Data Science"),
        makeTheme(2, "product-manager"),
        makeTheme(3, "creative-maker"),
      ],
    };

    const unknownAxis = {
      ...makeValidMap(),
      themes: [
        { ...makeTheme(1, "data-scientist"), axes: ["Musical"] },
        makeTheme(2, "product-manager"),
        makeTheme(3, "creative-maker"),
      ],
    };

    for (const input of [duplicateRank, badId, unknownAxis]) {
      const result = parseCareerMap(input);
      expect(result.ok).toBe(false);
    }
  });

  it("limits on lists and text", () => {
    const sevenSubjects = {
      ...makeValidMap(),
      themes: [
        { ...makeTheme(1, "data-scientist"), subjects: ["a", "b", "c", "d", "e", "f", "g"] },
        makeTheme(2, "product-manager"),
        makeTheme(3, "creative-maker"),
      ],
    };

    const emptyWhy = {
      ...makeValidMap(),
      themes: [
        { ...makeTheme(1, "data-scientist"), why: "   " },
        makeTheme(2, "product-manager"),
        makeTheme(3, "creative-maker"),
      ],
    };

    const longSoftSkill = {
      ...makeValidMap(),
      themes: [
        { ...makeTheme(1, "data-scientist"), softSkills: ["x".repeat(61)] },
        makeTheme(2, "product-manager"),
        makeTheme(3, "creative-maker"),
      ],
    };

    for (const input of [sevenSubjects, emptyWhy, longSoftSkill]) {
      const result = parseCareerMap(input);
      expect(result.ok).toBe(false);
    }
  });

  it("not JSON-like input", () => {
    for (const input of [null, "map", []]) {
      const result = parseCareerMap(input);
      expect(result.ok).toBe(false);
    }
  });
});
