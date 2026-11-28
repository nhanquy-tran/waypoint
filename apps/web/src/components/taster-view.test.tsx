import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { messages, TASTERS } from "@waypoint/shared";
import { TasterView } from "./taster-view";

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

describe("TasterView", () => {
  it("checked with all correct in Vietnamese", () => {
    const coding = TASTERS.find((taster) => taster.id === "coding")!;
    // answers equal to the taster's own answer keys
    const answers: Record<string, string | string[]> = {};
    for (const question of coding.questions) {
      answers[question.id] = question.answer;
    }

    const html = renderToStaticMarkup(
      <TasterView locale="vi" id="coding" answers={answers} checked />,
    );

    expect(html).toContain(escapeHtml(coding.title.vi));
    expect(html).toContain(escapeHtml(coding.read.vi));

    // score 3 of 3
    expect(html).toContain("3/3");

    // try.correct shown once per question
    const correct = escapeHtml(text("vi", "try.correct"));
    expect(html.split(correct).length - 1).toBe(3);

    // always-present parts: try-at-home text and three feeling buttons
    expect(html).toContain(escapeHtml(coding.tryAtHome.vi));
    expect(html).toContain(escapeHtml(text("vi", "try.feel.more")));
    expect(html).toContain(escapeHtml(text("vi", "try.feel.ok")));
    expect(html).toContain(escapeHtml(text("vi", "try.feel.no")));

    // the first feeling button links to activities, the third back to the list
    expect(html).toContain('href="/activities"');
    expect(html).toContain('href="/try"');
  });

  it("not checked yet", () => {
    const maths = TASTERS.find((taster) => taster.id === "maths")!;

    const html = renderToStaticMarkup(<TasterView locale="en" id="maths" />);

    // every question prompt appears
    for (const question of maths.questions) {
      expect(html).toContain(escapeHtml(question.prompt.en));
    }

    // no score before checking
    expect(html).not.toContain(escapeHtml(text("en", "try.score")));
  });

  it("unknown taster", () => {
    const html = renderToStaticMarkup(<TasterView locale="en" id="cooking" />);

    expect(html).toContain(escapeHtml(text("en", "try.notFound")));
    expect(html).toContain('href="/try"');
  });
  it("a check button submits the answers and the feelings are links", () => {
    const html = renderToStaticMarkup(<TasterView locale="en" id="maths" />);
    expect(html).toContain('<form method="get"');
    expect(html).toContain(escapeHtml(text("en", "try.check")));
    expect(html).not.toContain('type="button"');
    expect(html).toContain('href="/activities"');
  });

  it("order items show their label before the position box", () => {
    const maths = TASTERS.find((taster) => taster.id === "maths")!;
    const order = maths.questions.find((question) => question.kind === "order")!;
    const html = renderToStaticMarkup(<TasterView locale="en" id="maths" />);
    if (order.kind !== "order") throw new Error("expected an order question");
    const item = order.items[0];
    const label = html.indexOf(escapeHtml(item.label.en));
    const input = html.indexOf(`name="${order.id}-${item.id}"`);
    expect(label).toBeGreaterThan(-1);
    expect(input).toBeGreaterThan(label);
  });

  it("never lists order items in the answer order", () => {
    for (const taster of TASTERS) {
      const html = renderToStaticMarkup(<TasterView locale="en" id={taster.id} />);
      for (const question of taster.questions) {
        if (question.kind !== "order") continue;
        const shown = [...question.items]
          .map((item) => ({ id: item.id, at: html.indexOf(`name="${question.id}-${item.id}"`) }))
          .sort((a, b) => a.at - b.at)
          .map((item) => item.id);
        expect(shown).not.toEqual(question.answer);
      }
    }
  });

  it("names the question each result belongs to", () => {
    const html = renderToStaticMarkup(<TasterView locale="en" id="coding" answers={{}} checked />);
    expect(html).toContain(`${escapeHtml(text("en", "try.question"))} 1: ${escapeHtml(text("en", "try.incorrect"))}`);
    expect(html).toContain(`${escapeHtml(text("en", "try.question"))} 3: ${escapeHtml(text("en", "try.incorrect"))}`);
  });
});
