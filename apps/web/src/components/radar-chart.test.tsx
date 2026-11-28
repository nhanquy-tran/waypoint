import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AXES, messages, type Axis } from "@waypoint/shared";
import { RadarChart } from "./radar-chart";

// Read a dictionary value by string key; missing keys yield "" so the scenario
// fails on the render, not a lookup. The component's own typed `t(...)` calls
// enforce that every `careerMap.*` key exists at typecheck time.
function text(locale: "en" | "vi", key: string): string {
  return ((locale === "en" ? messages.en : messages.vi) as unknown as Record<string, string>)[key] ?? "";
}

const studentShape: Record<Axis, number> = {
  Analytical: 0.5,
  Creative: 0,
  Communication: 0.25,
  Leadership: 1,
  Technical: 0,
  Collaboration: 0,
};

const themeShape: Record<Axis, number> = {
  Analytical: 0.8,
  Creative: 0.4,
  Communication: 0.6,
  Leadership: 0.5,
  Technical: 0.9,
  Collaboration: 0.7,
};

describe("RadarChart", () => {
  it("Vietnamese chart", () => {
    const html = renderToStaticMarkup(
      <RadarChart locale="vi" studentShape={studentShape} themeShape={themeShape} />,
    );

    expect(html).toContain('role="img"');
    expect(html).toContain('viewBox="0 0 320 320"');
    expect(html).toContain(text("vi", "careerMap.radarTitle"));
    expect(html).toContain(text("vi", "careerMap.radarDesc"));
    for (const axis of AXES) {
      expect(html).toContain(text("vi", `careerMap.axis.${axis}`));
    }
    expect(html).toContain('data-series="student"');
    expect(html).toContain('data-series="themes"');
  });
});
