import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { messages, type CareerMap } from "@waypoint/shared";
import { SkillsMap } from "./skills-map";

// Read a dictionary value by string key; missing keys yield "" so the scenario
// fails on the render, not a lookup. The component's own typed `t(...)` calls
// enforce that every `careerMap.*` key exists at typecheck time.
function text(locale: "en" | "vi", key: string): string {
  return ((locale === "en" ? messages.en : messages.vi) as unknown as Record<string, string>)[key] ?? "";
}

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

describe("SkillsMap", () => {
  it("English map", () => {
    const html = renderToStaticMarkup(<SkillsMap locale="en" map={map} />);

    expect(html).toContain('role="img"');
    expect(html).toContain('viewBox="0 0 400 400"');
    expect(html).toContain(text("en", "careerMap.skillsMapTitle"));
    expect(html).toContain(text("en", "careerMap.you"));
    expect(html).toContain("Technology");
    expect(html).toContain('href="#skill-technology-0"');
    expect(html).toContain('href="#skill-technology-1"');
    expect(html).toContain('href="#skill-technology-2"');
  });
});
