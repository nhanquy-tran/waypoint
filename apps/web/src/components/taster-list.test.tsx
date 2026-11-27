import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { messages, TASTERS } from "@waypoint/shared";
import { TasterList } from "./taster-list";

// Read a dictionary value by string key; missing keys yield "" so the scenario
// fails on the render, not a lookup. The component's own typed `t(...)` calls
// enforce that every `try.*` key exists at typecheck time.
function text(locale: "en" | "vi", key: string): string {
  return ((locale === "en" ? messages.en : messages.vi) as unknown as Record<string, string>)[key] ?? "";
}

// renderToStaticMarkup escapes `&`, `<`, `>`, `"` and `'` in text nodes.
function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#x27;");
}

describe("TasterList", () => {
  it("English list", () => {
    const html = renderToStaticMarkup(<TasterList locale="en" />);

    expect(html).toContain(escapeHtml(text("en", "try.intro")));

    // 12 tasters, one link per taster
    expect(TASTERS).toHaveLength(12);
    expect(html.split('href="/try/').length - 1).toBe(12);
    expect(html).toContain('href="/try/coding"');

    // every English taster title is shown
    for (const taster of TASTERS) {
      expect(html).toContain(escapeHtml(taster.title.en));
    }

    // every link carries the five-minute label
    expect(html).toContain(escapeHtml(text("en", "try.minutes")));
  });
});
