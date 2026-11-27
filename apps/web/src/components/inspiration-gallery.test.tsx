import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { messages } from "@waypoint/shared";
import { InspirationGallery } from "./inspiration-gallery";

// Read a dictionary value by string key; missing keys yield "" so the scenario
// fails on the render, not a lookup. The component's own typed `t(...)` calls
// enforce that every `inspo.*` key exists at typecheck time.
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

describe("InspirationGallery", () => {
  it("Vietnamese gallery", () => {
    const html = renderToStaticMarkup(
      <InspirationGallery locale="vi" themeIds={["arts-creative"]} />,
    );

    // arts-creative has two people, so two cards, each with one safe link
    expect(html.split('target="_blank"').length - 1).toBe(2);
    expect(html.split('rel="noopener noreferrer"').length - 1).toBe(2);

    // the external-links note is shown in Vietnamese
    expect(html).toContain(escapeHtml(text("vi", "inspo.externalNote")));
  });
});
