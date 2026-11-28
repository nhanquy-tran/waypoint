import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { QuizChatPanel } from "./quiz-chat-panel";

// Gate fix (#160 review): the panel lives inside the quiz step form, so it must not render its own form.
describe("QuizChatPanel", () => {
  it("renders no nested form and a non-submitting send button", () => {
    const html = renderToStaticMarkup(<QuizChatPanel locale="en" questionId="team" />);
    expect(html).not.toContain("<form");
    expect(html).toMatch(/<button[^>]*type="button"/);
  });

  it("keeps the chat text out of the quiz form so it never lands in the URL", () => {
    const html = renderToStaticMarkup(<QuizChatPanel locale="en" questionId="team" />);
    const input = html.match(/<input[^>]*name="message"[^>]*>/)?.[0] ?? "";
    expect(input).toMatch(/form="quiz-chat"/);
    expect(html).not.toContain('id="quiz-chat"');
    expect(input).toMatch(/aria-label="/);
  });
});
