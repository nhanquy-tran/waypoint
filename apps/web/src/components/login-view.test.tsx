import { messages } from "@waypoint/shared";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LoginView } from "./login-view";

// Read a dictionary value by string key; missing keys yield "" so the
// scenario fails on the render rather than a lookup.
function text(locale: "en" | "vi", key: string): string {
  return ((locale === "en" ? messages.en : messages.vi) as unknown as Record<string, string>)[key] ?? "";
}

describe("LoginView", () => {
  it("Vietnamese login with an error", () => {
    const html = renderToStaticMarkup(<LoginView locale="vi" error="credentials" />);

    expect(html).toContain(text("vi", "login.google"));
    expect(html).toContain(text("vi", "login.error.credentials"));
    expect(html).toContain('name="email"');
    expect(html).toContain('name="password"');
    expect(html).toContain('href="/terms"');
    expect(html).toContain('href="/privacy"');
  });
});
