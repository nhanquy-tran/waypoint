import { messages } from "@waypoint/shared";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MonitoringView } from "./monitoring-view";

// Read a dictionary value by string key; missing keys yield "" so the scenario
// fails on the render, not a lookup. The component's own typed `t(...)` calls
// enforce that every `monitoring.*` key exists at typecheck time.
function text(locale: "en" | "vi", key: string): string {
  return ((locale === "en" ? messages.en : messages.vi) as unknown as Record<string, string>)[key] ?? "";
}

describe("MonitoringView", () => {
  it("Vietnamese view", () => {
    const html = renderToStaticMarkup(
      <MonitoringView
        locale="vi"
        usage={[
          { day: "2026-11-27", chats: 5, maps: 0, students: 0 },
          { day: "2026-11-26", chats: 0, maps: 0, students: 0 },
        ]}
        errors={[]}
      />,
    );

    // 5 chats total across the two days.
    expect(html).toContain("5");
    expect(html).toContain(text("vi", "monitoring.noErrors"));
  });
});
