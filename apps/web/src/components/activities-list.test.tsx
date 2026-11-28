import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { messages } from "@waypoint/shared";
import type { Activity, SavedStatus } from "../lib/activities/view";
import { ActivitiesList } from "./activities-list";

// Read a dictionary value by string key; missing keys yield "" so the scenario
// fails on the render, not a lookup. The component's own typed `t(...)` calls
// enforce that every `activities.*` key exists at typecheck time.
function text(locale: "en" | "vi", key: string): string {
  return ((locale === "en" ? messages.en : messages.vi) as unknown as Record<string, string>)[key] ?? "";
}

const activities: Activity[] = [
  {
    id: "a1",
    title: "Number Puzzles Club",
    summary: "Puzzles and patterns.",
    category: "academic",
    commitment: "Weekly",
    skills: ["Maths"],
    isExample: true,
  },
  {
    id: "a2",
    title: "Reading Buddies",
    summary: "Read with younger students.",
    category: "service",
    commitment: "Termly",
    skills: ["Reading"],
    isExample: true,
  },
  {
    id: "a3",
    title: "School App Jam",
    summary: "Build a small app.",
    category: "tech",
    commitment: "One afternoon",
    skills: ["Coding"],
    isExample: true,
  },
];

const saved: Record<string, SavedStatus> = {
  a2: "completed",
  a3: "saved",
};

describe("ActivitiesList", () => {
  it("Vietnamese list", () => {
    const html = renderToStaticMarkup(
      <ActivitiesList locale="vi" activities={activities} saved={saved} tab="all" query="" />,
    );

    expect(html).toContain("Number Puzzles Club");
    expect(html).toContain("Reading Buddies");
    expect(html).toContain("School App Jam");

    // All three activities are examples, so the badge appears three times.
    const example = text("vi", "activities.example");
    expect(html.split(example).length - 1).toBe(3);

    // Counts for all, saved, in progress, completed are 3, 1, 0, 1 (tab order);
    // the test data has no other digits, so these are the rendered counts.
    expect(html.replace(/[^0-9]/g, "")).toBe("3101");
  });

  it("nothing matches", () => {
    const html = renderToStaticMarkup(
      <ActivitiesList locale="en" activities={activities} saved={saved} tab="all" query="zzz" />,
    );

    expect(html).toContain(text("en", "activities.empty"));
    expect(html).not.toContain("Number Puzzles Club");
  });

  // Gate fix (#146 review): saved activities can change status or be removed.
  it("saved activities offer status and remove forms", () => {
    const html = renderToStaticMarkup(
      <ActivitiesList locale="en" activities={activities} saved={saved} tab="all" query="" />,
    );
    expect(html).toContain('name="kind" value="status"');
    expect(html).toContain('name="kind" value="remove"');
    expect(html).toContain('<select name="status"');
    expect(html).toContain(text("en", "activities.remove"));
  });

  it("tabs are links that keep the search, and a search box is offered", () => {
    const html = renderToStaticMarkup(
      <ActivitiesList locale="en" activities={activities} saved={saved} tab="saved" query="club" />,
    );
    expect(html).toContain('href="/activities?tab=in_progress&amp;query=club"');
    expect(html).toMatch(/<a[^>]*href="\/activities\?tab=saved&amp;query=club"[^>]*aria-current="page"/);
    expect(html).toContain('name="query"');
    expect(html).toContain('value="club"');
  });

  it("shows the category in the reader's language", () => {
    const html = renderToStaticMarkup(
      <ActivitiesList locale="vi" activities={activities} saved={{}} tab="all" query="" />,
    );
    expect(html).toContain(text("vi", "activities.category.academic"));
    expect(html).not.toContain(">academic<");
  });
});
