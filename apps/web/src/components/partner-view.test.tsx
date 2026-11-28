import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { messages } from "@waypoint/shared";
import {
  PartnerView,
  type PartnerActivityStat,
  type PartnerOrganisation,
} from "./partner-view";

// Read a dictionary value by string key; missing keys yield "" so the scenario
// fails on the render, not a lookup. The component's own typed `t(...)` calls
// enforce that every `partner.*` key exists at typecheck time.
function text(locale: "en" | "vi", key: string): string {
  return ((locale === "en" ? messages.en : messages.vi) as unknown as Record<string, string>)[key] ?? "";
}

describe("PartnerView", () => {
  it("organisation with stats", () => {
    const organisation: PartnerOrganisation = {
      name: "Code Club Saigon",
      logoEmoji: "🤖",
      blurb: "",
      contactEmail: "",
      website: "https://codeclub.example",
    };
    const stats: PartnerActivityStat[] = [
      { activityId: "app-jam", title: "App Jam", saved: 4, completed: 1, students: 4 },
      { activityId: "robot-lab", title: "Robot Lab", saved: 0, completed: 0, students: 0 },
    ];

    const html = renderToStaticMarkup(
      <PartnerView locale="en" organisation={organisation} stats={stats} />,
    );

    // The name input is pre-filled with the organisation name.
    const nameInput = html.match(/<input[^>]*name="name"[^>]*>/)?.[0] ?? "";
    expect(nameInput).toContain('value="Code Club Saigon"');

    // App Jam completion: round(100 * 1 / 4) = 25.
    expect(html).toContain("App Jam");
    expect(html).toContain("25");

    // The anonymity line always renders (counts only, never who).
    expect(html).toContain(text("en", "partner.anonymous"));

    // Robot Lab completion: saved is 0, so the percentage is 0 (no NaN/Infinity).
    const robotRow = html.slice(html.indexOf("Robot Lab"));
    expect(robotRow).toContain("0");
    expect(robotRow).not.toContain("NaN");
    expect(robotRow).not.toContain("Infinity");
  });

  it("no organisation yet", () => {
    const html = renderToStaticMarkup(
      <PartnerView locale="vi" organisation={null} stats={[]} />,
    );

    expect(html).toContain(text("vi", "partner.createIntro"));

    // With no organisation the name input exists and starts empty.
    const nameInput = html.match(/<input[^>]*name="name"[^>]*>/)?.[0] ?? "";
    expect(nameInput).not.toBe("");
    expect(nameInput).not.toMatch(/value="[^"]+"/);
  });

  it("categories are translated, completion is a percentage, and each form has a heading", () => {
    const html = renderToStaticMarkup(
      <PartnerView
        locale="vi"
        organisation={{ id: "o1", name: "Code Club", logoEmoji: "", blurb: "", contactEmail: "", website: "" }}
        stats={[{ activityId: "a", title: "App Jam", saved: 4, completed: 1, students: 4 }]}
      />,
    );
    expect(html).toContain(`<option value="technology">${text("vi", "activities.category.technology")}</option>`);
    expect(html).toContain("25%");
    expect(html).toContain(text("vi", "partner.profileTitle"));
    expect(html).toContain(text("vi", "partner.addTitle"));
  });
});
