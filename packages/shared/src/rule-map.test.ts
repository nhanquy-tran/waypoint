import { describe, expect, it } from "vitest";
import { parseCareerMap } from "./career-map";
import { buildRuleBasedMap } from "./rule-map";

const technicalAnswers = {
  interests: ["coding", "maths"],
  strengths: ["technical", "analysis"],
  values: ["independence"],
  goals: ["tech-career"],
};

describe("buildRuleBasedMap", () => {
  it("a technical student", () => {
    // technology: 3+3 interests + 2+2 strengths + 1 value + 1 goal = 12
    // stem-engineering: 3+3 interests + 2+2 strengths + 0 values + 1 goal = 11
    // healthcare and environment tie at 2 (analysis axis only); healthcare wins in catalogue order
    const map = buildRuleBasedMap(technicalAnswers, "en");

    expect(map.themes.map((theme) => theme.id)).toEqual([
      "technology",
      "stem-engineering",
      "healthcare",
    ]);
  });

  it("a creative student", () => {
    // arts-creative: 3+3 interests + 2+2 strengths + 1 value + 1 goal = 12
    // media-communication: 3 interests + 2+2 strengths + 1 value + 1 goal = 9
    // business and education-social tie at 2 (presenting axis only); business wins in catalogue order
    const map = buildRuleBasedMap(
      {
        interests: ["design", "music"],
        strengths: ["creativity", "presenting"],
        values: ["creativity"],
        goals: ["creative-work"],
      },
      "en",
    );

    expect(map.themes.map((theme) => theme.id)).toEqual([
      "arts-creative",
      "media-communication",
      "business",
    ]);
  });

  it("empty answers", () => {
    // Every theme scores 0, so ties resolve to catalogue order: stem-engineering, technology, healthcare
    const map = buildRuleBasedMap({
      interests: [],
      strengths: [],
      values: [],
      goals: [],
    });

    expect(map.themes.map((theme) => theme.id)).toEqual([
      "stem-engineering",
      "technology",
      "healthcare",
    ]);
  });

  it("valid in both languages", () => {
    const en = buildRuleBasedMap(technicalAnswers, "en");
    const vi = buildRuleBasedMap(technicalAnswers, "vi");
    const fr = buildRuleBasedMap(technicalAnswers, "fr");

    for (const map of [en, vi, fr]) {
      expect(parseCareerMap(map).ok).toBe(true);
    }

    expect(vi.themes.map((theme) => theme.title)).not.toEqual(
      en.themes.map((theme) => theme.title),
    );
    expect(fr).toEqual(en);
    // technology is rank 1 for the technical student; its catalogue axes are Technical then Analytical
    expect(en.themes[0].axes).toEqual(["Technical", "Analytical"]);
  });
});
