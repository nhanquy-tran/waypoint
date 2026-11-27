import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS, messages } from "@waypoint/shared";
import { ProgressView } from "./progress-view";

// Read a dictionary value by string key; missing keys yield "" so the scenario
// fails on the render, not a lookup. The component's own typed `t(...)` calls
// enforce that every `progress.*` key exists at typecheck time.
function text(locale: "en" | "vi", key: string): string {
  return ((locale === "en" ? messages.en : messages.vi) as unknown as Record<string, string>)[key] ?? "";
}

function achievementName(id: string, locale: "en" | "vi"): string {
  return ACHIEVEMENTS.find((achievement) => achievement.id === id)?.name[locale] ?? "";
}

describe("ProgressView", () => {
  it("with a note and reflections", () => {
    const html = renderToStaticMarkup(
      <ProgressView
        locale="en"
        completionPercent={62.6}
        counts={{ reflections: 2, completed: 0, quizzes: 1, mapsViewed: 0, saved: 0 }}
        reflections={[
          { body: "Second", createdAt: "2026-11-27T17:30:00Z" },
          { body: "First", createdAt: "2026-11-26T03:00:00Z" },
        ]}
        counselorNote={{ status: "needs_discussion", note: "Let's talk" }}
        today={new Date("2026-11-27T17:30:00Z")}
      />,
    );

    // Math.round(62.6) = 63, clamped to the 0-100 range.
    expect(html).toContain("63");
    expect(html).toContain(text("en", "progress.needsDiscussion"));
    expect(html).toContain("Let&#x27;s talk");

    // Reflections are rendered in the given order: "Second" before "First".
    const second = html.indexOf("Second");
    const first = html.indexOf("First");
    expect(second).toBeGreaterThanOrEqual(0);
    expect(first).toBeGreaterThan(second);

    // 2026-11-27T17:30:00Z is 00:30 on 2026-11-28 in UTC+7 -> 28/11/2026.
    expect(html).toContain("28/11/2026");

    expect(html).toContain(text("en", "progress.private"));
    // reflections 2 >= 1 unlocks the "reflector" achievement.
    expect(html).toContain(achievementName("reflector", "en"));
  });

  it("empty state in Vietnamese", () => {
    const html = renderToStaticMarkup(
      <ProgressView
        locale="vi"
        completionPercent={0}
        counts={{ reflections: 0, completed: 0, quizzes: 0, mapsViewed: 0, saved: 0 }}
        reflections={[]}
        counselorNote={null}
        today={new Date("2026-11-27T17:30:00Z")}
      />,
    );

    expect(html).toContain(text("vi", "progress.noNote"));
    expect(html).toContain(text("vi", "progress.noReflections"));
  });
});
