import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS, unlockedAchievements } from "./achievements";

describe("unlockedAchievements", () => {
  it("a new student", () => {
    const unlocked = unlockedAchievements({
      quizzes: 0,
      mapsViewed: 0,
      saved: 0,
      completed: 0,
      reflections: 0,
    });

    expect(unlocked).toEqual([]);
  });

  it("an active student", () => {
    const unlocked = unlockedAchievements({
      quizzes: 1,
      mapsViewed: 2,
      saved: 3,
      completed: 0,
      reflections: 5,
    });

    // quizzes>=1, mapsViewed>=1, saved>=1, reflections>=5 unlock; completed 0 does not
    expect(unlocked).toEqual([
      "first-quiz",
      "map-explorer",
      "saver",
      "reflector",
      "deep-thinker",
    ]);
  });

  it("bad counts are zero", () => {
    const unlocked = unlockedAchievements({
      quizzes: -1,
      reflections: 4.5,
    });

    // negative and fractional counts are treated as 0, so nothing unlocks
    expect(unlocked).toEqual([]);
  });
});

describe("ACHIEVEMENTS", () => {
  it("names", () => {
    expect(ACHIEVEMENTS).toHaveLength(6);
    expect(ACHIEVEMENTS.find((a) => a.id === "reflector")?.name.en).toBe(
      "Reflector",
    );
    for (const achievement of ACHIEVEMENTS) {
      expect(achievement.name.en).not.toBe("");
      expect(achievement.name.vi).not.toBe("");
    }
  });
});
