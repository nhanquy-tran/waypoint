import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { messages, QUESTIONS, type QuizAnswers } from "@waypoint/shared";
import { encodeDraft } from "../lib/quiz/draft";
import { QuizView } from "./quiz-view";

// Read a dictionary value by string key; missing keys yield "" so the scenario
// fails on the render, not a lookup. The component's own typed `t(...)` calls
// enforce that every `quiz.*` key exists at typecheck time.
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

const emptyAnswers: QuizAnswers = {
  interests: [],
  interestNotes: {},
  strengths: [],
  team: "",
  style: "",
  values: [],
  goals: [],
};

const completeAnswers: QuizAnswers = {
  interests: ["coding"],
  interestNotes: { coding: "games" },
  strengths: ["analysis"],
  team: "build",
  style: "planner",
  values: ["learning"],
  goals: ["tech-career"],
};

describe("QuizView", () => {
  it("interests step in Vietnamese", () => {
    const html = renderToStaticMarkup(
      <QuizView
        locale="vi"
        step={0}
        answers={{ ...emptyAnswers, interests: ["coding"] }}
        chat={{ messages: [] }}
      />,
    );

    expect(html).toContain("1/6");

    const coding = QUESTIONS.find((q) => q.id === "interests")!.options.find(
      (o) => o.id === "coding",
    )!;
    expect(html).toContain(escapeHtml(coding.label.vi));

    // interests has 12 options, rendered as checkboxes; exactly one (coding) is checked.
    expect(html.split('type="checkbox"').length - 1).toBe(12);
    expect(html.split("checked").length - 1).toBe(1);

    // One note input per chosen interest, named note-<id>.
    expect(html).toContain('name="note-coding"');

    // Step 0 has no back link.
    expect(html).not.toContain("<a");
  });

  it("incomplete single question", () => {
    const html = renderToStaticMarkup(
      <QuizView locale="en" step={2} answers={emptyAnswers} chat={{ messages: [] }} />,
    );

    // team is the single question at step 2 with 5 options, rendered as radio buttons.
    expect(html.split('type="radio"').length - 1).toBe(5);

    // Gate arbitration (#155): Next always submits; an incomplete step keeps the student on it (MODIFIED spec).
    expect(html).toMatch(/<button[^>]*name="go"[^>]*>|<button[^>]*value="next"[^>]*name="go"/);
    expect(html).toMatch(/<button[^>]*value="next"/);
    // Gate fix (#155): each option submits its own id, not "on".
    expect(html).toContain('value="build"');

    // Step 2 has a back link.
    expect(html).toContain("<a");
  });

  it("review with chat", () => {
    const html = renderToStaticMarkup(
      <QuizView
        locale="en"
        step="review"
        answers={completeAnswers}
        chat={{
          messages: [
            { role: "user", text: "What is this?" },
            { role: "assistant", text: "It asks how you like to work." },
          ],
        }}
      />,
    );

    const coding = QUESTIONS.find((q) => q.id === "interests")!.options.find(
      (o) => o.id === "coding",
    )!;
    // The chosen interest `coding` is labelled "Technology & Coding" in English.
    expect(html).toContain(escapeHtml(coding.label.en));
    expect(html).toContain("games");

    const submit = text("en", "quiz.submit");
    const chatPrivacy = text("en", "quiz.chatPrivacy");
    expect(submit.length).toBeGreaterThan(0);
    expect(chatPrivacy.length).toBeGreaterThan(0);
    expect(html).toContain(escapeHtml(submit));
    expect(html).toContain(escapeHtml(chatPrivacy));

    // Both messages appear in the given order.
    const first = html.indexOf("What is this?");
    const second = html.indexOf("It asks how you like to work.");
    expect(first).toBeGreaterThanOrEqual(0);
    expect(second).toBeGreaterThan(first);

    expect(html).toContain('name="message"');
  });
  it("review edit links reopen each question with the answers kept", () => {
    const html = renderToStaticMarkup(
      <QuizView locale="en" step="review" answers={completeAnswers} chat={{ messages: [] }} />,
    );
    const draft = encodeDraft(completeAnswers);
    QUESTIONS.forEach((_, index) => {
      expect(html).toContain(`href="/discover?step=${index}&amp;draft=${draft}"`);
    });
    expect(html).not.toContain('href="#"');
  });

  it("interest notes are labelled with the interest they belong to", () => {
    const html = renderToStaticMarkup(
      <QuizView locale="en" step={0} answers={{ interests: ["coding"] }} chat={{ messages: [] }} />,
    );
    const coding = QUESTIONS[0].options.find((o) => o.id === "coding")!;
    const placeholder = text("en", "quiz.notePlaceholder").replace("{interest}", coding.label.en);
    expect(placeholder.length).toBeGreaterThan(10);
    expect(html).toContain(`placeholder="${escapeHtml(placeholder)}"`);
  });
});
