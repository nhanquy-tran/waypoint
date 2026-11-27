import { messages } from "@waypoint/shared";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AppNav } from "./app-nav";

// Read a dictionary value by string key; missing keys yield "" so the
// scenario fails on the render, not a lookup. The component's own typed
// `t(...)` calls enforce that every `nav.*` key exists at typecheck time.
function text(locale: "en" | "vi", key: string): string {
  return ((locale === "en" ? messages.en : messages.vi) as unknown as Record<string, string>)[key] ?? "";
}

describe("AppNav", () => {
  it("counselor on a sub-page in Vietnamese", () => {
    const html = renderToStaticMarkup(
      <AppNav locale="vi" role="counselor" name="Hoa" currentPath="/counselor/students" />,
    );

    expect(html).toContain("Hoa");
    expect(html).toContain(text("vi", "nav.counselor"));
    expect(html).toContain(text("vi", "nav.signOut"));

    // Only the /counselor link is marked as the current page.
    const active = html.match(/<a[^>]*aria-current="page"[^>]*>/g) ?? [];
    expect(active).toHaveLength(1);
    expect(active[0]).toContain('href="/counselor"');

    // The language link points to English and is labelled from the dictionary.
    expect(html).toContain('href="?lang=en"');
    expect(html).toContain(text("vi", "nav.language"));

    // Sign out is a form posting to /auth/signout.
    expect(html).toContain('action="/auth/signout"');
    expect(html).toContain('method="post"');
  });

  it("student has no staff links", () => {
    const html = renderToStaticMarkup(
      <AppNav locale="en" role="student" name="" currentPath="/dashboard" />,
    );

    expect(html).not.toContain('href="/counselor"');
    expect(html).not.toContain('href="/partner"');
    expect(html).not.toContain('href="/admin"');
  });
});
