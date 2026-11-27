import { describe, expect, it } from "vitest";
import { PEOPLE, peopleForThemes } from "./inspiration";
import { THEMES } from "./rule-map";

describe("PEOPLE", () => {
  it("catalogue shape", () => {
    // 8 rule-based themes, two people each = 16 entries
    expect(PEOPLE).toHaveLength(THEMES.length * 2); // 8 * 2 = 16

    // each rule-based theme has exactly two people
    for (const theme of THEMES) {
      expect(PEOPLE.filter((p) => p.theme === theme.id)).toHaveLength(2);
    }

    // ids are unique
    const ids = PEOPLE.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);

    // region counts meet the minimums
    const vietnam = PEOPLE.filter((p) => p.region === "vietnam").length;
    const international = PEOPLE.filter(
      (p) => p.region === "international",
    ).length;
    expect(vietnam).toBeGreaterThanOrEqual(1);
    expect(international).toBeGreaterThanOrEqual(5);

    for (const person of PEOPLE) {
      // every link is https
      expect(person.link.startsWith("https://")).toBe(true);
      // no text is empty
      expect(person.name).not.toBe("");
      expect(person.role.en).not.toBe("");
      expect(person.role.vi).not.toBe("");
      expect(person.story.en).not.toBe("");
      expect(person.story.vi).not.toBe("");
      // English story at most 200 characters
      expect(person.story.en.length).toBeLessThanOrEqual(200);
    }
  });
});

describe("peopleForThemes", () => {
  it("ordering and empty list", () => {
    // technology then healthcare, catalogue order within each theme
    const ordered = peopleForThemes(["technology", "healthcare"]);
    const expected = [
      ...PEOPLE.filter((p) => p.theme === "technology"),
      ...PEOPLE.filter((p) => p.theme === "healthcare"),
    ];
    expect(ordered).toEqual(expected);
    expect(ordered.map((p) => p.theme)).toEqual([
      "technology",
      "technology",
      "healthcare",
      "healthcare",
    ]);

    // empty list returns everyone in catalogue order
    expect(peopleForThemes([])).toHaveLength(16);
    expect(peopleForThemes([])).toEqual(PEOPLE);
  });
});
