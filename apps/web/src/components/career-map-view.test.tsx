import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { messages, type Axis, type CareerMap } from "@waypoint/shared";
import { CareerMapView } from "./career-map-view";

// Read a dictionary value by string key; missing keys yield "" so the scenario
// fails on the render, not a lookup. The component's own typed `t(...)` calls
// enforce that every `careerMap.*` key exists at typecheck time.
function text(locale: "en" | "vi", key: string): string {
  return ((locale === "en" ? messages.en : messages.vi) as unknown as Record<string, string>)[key] ?? "";
}

const zeroShape: Record<Axis, number> = {
  Analytical: 0,
  Creative: 0,
  Communication: 0,
  Leadership: 0,
  Technical: 0,
  Collaboration: 0,
};

// Valid map whose themes are listed in rank order 2, 1, 3 (the component renders 1, 2, 3).
const aiMap: CareerMap = {
  summary: "You enjoy building and explaining things.",
  themes: [
    {
      rank: 2,
      id: "second",
      title: "Second Direction",
      why: "You like steady improvement.",
      subjects: ["Maths"],
      technicalSkills: ["Spreadsheets"],
      softSkills: ["Patience"],
      axes: ["Analytical"],
    },
    {
      rank: 1,
      id: "first",
      title: "First Direction",
      why: "You are drawn to making things work.",
      subjects: ["Science"],
      technicalSkills: ["Circuits"],
      softSkills: ["Curiosity"],
      axes: ["Technical"],
    },
    {
      rank: 3,
      id: "third",
      title: "Third Direction",
      why: "You enjoy helping people.",
      subjects: ["History"],
      technicalSkills: ["Writing"],
      softSkills: ["Empathy"],
      axes: ["Communication"],
    },
  ],
};

describe("CareerMapView", () => {
  it("English AI map", () => {
    const html = renderToStaticMarkup(
      <CareerMapView locale="en" map={aiMap} source="ai" studentShape={zeroShape} themeShape={zeroShape} />,
    );

    const first = html.indexOf("First Direction");
    const second = html.indexOf("Second Direction");
    const third = html.indexOf("Third Direction");
    expect(first).toBeGreaterThanOrEqual(0);
    expect(second).toBeGreaterThan(first);
    expect(third).toBeGreaterThan(second);

    expect(html).toContain(aiMap.summary);
    for (const theme of aiMap.themes) {
      expect(html).toContain(theme.why);
      for (const subject of theme.subjects) expect(html).toContain(subject);
      for (const skill of theme.technicalSkills) expect(html).toContain(skill);
      for (const skill of theme.softSkills) expect(html).toContain(skill);
    }

    expect(html).toContain(text("en", "careerMap.title"));
    expect(html).toContain(text("en", "careerMap.subjects"));
    expect(html).toContain(text("en", "careerMap.technicalSkills"));
    expect(html).toContain(text("en", "careerMap.softSkills"));
    expect(html).toContain(text("en", "careerMap.disclaimer"));
    expect(html).not.toContain(text("en", "careerMap.rulesNotice"));
  });

  it("rule-based map in Vietnamese", () => {
    const html = renderToStaticMarkup(
      <CareerMapView locale="vi" map={aiMap} source="rules" studentShape={zeroShape} themeShape={zeroShape} />,
    );

    expect(html).toContain(text("vi", "careerMap.rulesNotice"));
    expect(html).toContain(text("vi", "careerMap.title"));
  });

  it("values and gaps", () => {
    const studentShape: Record<Axis, number> = {
      Analytical: 1,
      Creative: 0.8,
      Communication: 0,
      Leadership: 0,
      Technical: 0.2,
      Collaboration: 0.8,
    };
    const themeShape: Record<Axis, number> = {
      Analytical: 0.5,
      Creative: 0.5,
      Communication: 0.5,
      Leadership: 0,
      Technical: 1,
      Collaboration: 0,
    };

    const html = renderToStaticMarkup(
      <CareerMapView locale="en" map={aiMap} source="ai" studentShape={studentShape} themeShape={themeShape} />,
    );

    // Technical row: student 0.2 -> Math.round(0.2 * 100) = 20; theme 1 -> Math.round(1 * 100) = 100.
    const technicalRow = html.slice(html.indexOf(text("en", "careerMap.axis.Technical")));
    expect(technicalRow).toContain("20");
    expect(technicalRow).toContain("100");

    // compareShapes: Technical gap = 1 - 0.2 = 0.8, Communication gap = 0.5 - 0 = 0.5 -> Technical first.
    const gaps = html.slice(html.indexOf(text("en", "careerMap.gaps")));
    const technicalInGaps = gaps.indexOf(text("en", "careerMap.axis.Technical"));
    const communicationInGaps = gaps.indexOf(text("en", "careerMap.axis.Communication"));
    expect(technicalInGaps).toBeGreaterThanOrEqual(0);
    expect(communicationInGaps).toBeGreaterThan(technicalInGaps);
  });

  it("no gaps", () => {
    const allOnes: Record<Axis, number> = {
      Analytical: 1,
      Creative: 1,
      Communication: 1,
      Leadership: 1,
      Technical: 1,
      Collaboration: 1,
    };

    const html = renderToStaticMarkup(
      <CareerMapView locale="en" map={aiMap} source="ai" studentShape={allOnes} themeShape={zeroShape} />,
    );

    expect(html).toContain(text("en", "careerMap.noGaps"));
  });
});
