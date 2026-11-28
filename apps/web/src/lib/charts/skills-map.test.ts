import { describe, expect, it } from "vitest";
import type { CareerMap } from "@waypoint/shared";
import { layoutSkillsMap } from "./skills-map";

const map: CareerMap = {
  summary: "A path into technology, healthcare and engineering.",
  themes: [
    {
      rank: 1,
      id: "technology",
      title: "Technology",
      why: "You like building and fixing things.",
      subjects: ["Computing"],
      technicalSkills: ["coding", "testing"],
      softSkills: ["teamwork"],
      axes: ["Technical", "Analytical"],
    },
    {
      rank: 2,
      id: "healthcare",
      title: "Healthcare",
      why: "You care about people.",
      subjects: ["Biology"],
      technicalSkills: ["caring"],
      softSkills: [],
      axes: ["Communication"],
    },
    {
      rank: 3,
      id: "engineering",
      title: "Engineering",
      why: "You like maths and design.",
      subjects: ["Maths"],
      technicalSkills: ["maths"],
      softSkills: [],
      axes: ["Analytical"],
    },
  ],
};

describe("layoutSkillsMap", () => {
  it("layout of a map", () => {
    const layout = layoutSkillsMap(map);

    expect(layout.center).toEqual({ x: 200, y: 200 });
    expect(layout.themes).toHaveLength(3);

    // Theme i sits at -90° + i*120° on radius 90: rank 1 (i=0) is 200 + 90*cos(-90°)=200, 200 + 90*sin(-90°)=110.
    const technology = layout.themes.find((theme) => theme.id === "technology");
    expect(technology).toMatchObject({ x: 200, y: 110 });

    const technologySkills = layout.skills.filter((skill) => skill.theme === "technology");
    expect(technologySkills.map((skill) => skill.name)).toEqual(["coding", "testing", "teamwork"]);
    expect(technologySkills.map((skill) => skill.anchor)).toEqual([
      "skill-technology-0",
      "skill-technology-1",
      "skill-technology-2",
    ]);

    // Three skills spread evenly over ±50°: the middle one sits on the theme angle, 200 + 170*cos(-90°)=200, 200 + 170*sin(-90°)=30.
    expect(technologySkills[1]).toMatchObject({ x: 200, y: 30 });

    // Every skill (3 for technology, 1 each for the other themes) sits on the 170-radius ring; rounding keeps it within 0.1 of 170.
    expect(layout.skills).toHaveLength(5);
    for (const skill of layout.skills) {
      const distance = Math.hypot(skill.x - layout.center.x, skill.y - layout.center.y);
      expect(distance).toBeGreaterThanOrEqual(169.9);
      expect(distance).toBeLessThanOrEqual(170.1);
    }
  });
});
