import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CareerMap } from "@waypoint/shared";
import { CareerMapView } from "./career-map-view";

// Gate fix (#159): every skill link in the radial map must land on an element of the skills list.
const theme = (rank: 1 | 2 | 3, id: string, technical: string[], soft: string[]) => ({
  rank, id, title: id, why: "Fits you.", subjects: ["Maths"], technicalSkills: technical, softSkills: soft,
  axes: ["Analytical" as const],
});
const map: CareerMap = {
  summary: "Three directions.",
  themes: [
    theme(1, "technology", ["coding", "testing"], ["teamwork"]),
    theme(2, "business", ["budgeting"], ["presenting"]),
    theme(3, "healthcare", ["biology"], []),
  ],
};
const flat = { Analytical: 0, Creative: 0, Communication: 0, Leadership: 0, Technical: 0, Collaboration: 0 };

describe("skill anchors", () => {
  it("every skills-map link has a target in the skills list", () => {
    const html = renderToStaticMarkup(
      <CareerMapView locale="en" map={map} source="ai" studentShape={flat} themeShape={flat} />,
    );
    const hrefs = [...html.matchAll(/href="#(skill-[^"]+)"/g)].map((m) => m[1]);
    expect(hrefs).toContain("skill-technology-2");
    for (const anchor of hrefs) expect(html).toContain(`id="${anchor}"`);
  });
});
