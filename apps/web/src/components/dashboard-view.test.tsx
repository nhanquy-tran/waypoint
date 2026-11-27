import { ACHIEVEMENTS, STEPS, messages } from "@waypoint/shared";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DashboardView } from "./dashboard-view";

// Read a dictionary value by string key; missing keys yield "" so the
// scenario fails on the render, not a lookup. The component's own typed
// `t(...)` calls enforce that every `dashboard.*` key exists at typecheck time.
function text(locale: "en" | "vi", key: string): string {
  return ((locale === "en" ? messages.en : messages.vi) as unknown as Record<string, string>)[key] ?? "";
}

// Achievement and getting-started labels live in shared data, not the copy dictionary.
function achievementName(id: string, locale: "en" | "vi"): string {
  return ACHIEVEMENTS.find((achievement) => achievement.id === id)?.name[locale] ?? "";
}

function stepLabel(id: string, locale: "en" | "vi"): string {
  return STEPS.find((step) => step.id === id)?.label[locale] ?? "";
}

describe("DashboardView", () => {
  it("new student", () => {
    const html = renderToStaticMarkup(
      <DashboardView
        locale="en"
        name="Trần Minh"
        state={{ signedIn: true, profileComplete: false, quizDone: false, mapViewed: false, activitySaved: false }}
        counts={{ quizzes: 0, mapsViewed: 0, saved: 0, completed: 0, reflections: 0, connections: 0 }}
      />,
    );

    // Greeting uses the first word of the display name.
    expect(html).toContain(text("en", "dashboard.greeting"));
    expect(html).toContain("Trần");
    // Only signedIn is true, so gettingStarted reports 1 of 5 done.
    expect(html).toContain("1/5");
    expect(html).toContain(text("en", "dashboard.profileNotice"));
    expect(html).toContain(text("en", "dashboard.noAchievements"));
    // The profile notice and the "profile" next step both link to /settings.
    expect(html).toContain('href="/settings"');
  });

  it("student with progress in Vietnamese", () => {
    const html = renderToStaticMarkup(
      <DashboardView
        locale="vi"
        name=""
        state={{ signedIn: true, profileComplete: true, quizDone: true, mapViewed: false, activitySaved: true }}
        counts={{ quizzes: 1, mapsViewed: 0, saved: 2, completed: 0, reflections: 1, connections: 1 }}
      />,
    );

    expect(html).toContain(text("vi", "dashboard.greetingNoName"));
    // Every flag except mapViewed is true, so gettingStarted reports 4 of 5 done.
    expect(html).toContain("4/5");
    // The first not-done step is career-map, labelled and linked to /career-map.
    expect(html).toContain(stepLabel("career-map", "vi"));
    expect(html).toContain('href="/career-map"');
    // The profile is complete, so the notice is not shown.
    expect(html).not.toContain(text("vi", "dashboard.profileNotice"));
    // quizzes 1, saved 2 and reflections 1 unlock first-quiz, saver and reflector.
    expect(html).toContain(achievementName("first-quiz", "vi"));
    expect(html).toContain(achievementName("saver", "vi"));
    expect(html).toContain(achievementName("reflector", "vi"));
  });

  it("quick actions", () => {
    const html = renderToStaticMarkup(
      <DashboardView
        locale="en"
        name=""
        state={{ signedIn: false, profileComplete: false, quizDone: false, mapViewed: false, activitySaved: false }}
        counts={{ quizzes: 0, mapsViewed: 0, saved: 0, completed: 0, reflections: 0, connections: 0 }}
      />,
    );

    expect(html).toContain('href="/discover"');
    expect(html).toContain('href="/career-map"');
    expect(html).toContain('href="/activities"');
    expect(html).toContain('href="/linkup"');
  });
});
