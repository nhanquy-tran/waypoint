import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { messages } from "@waypoint/shared";
import type { Student } from "../lib/counselor/students";
import { CounselorView, StudentDetail } from "./counselor-view";

// Read a dictionary value by string key; missing keys yield "" so the scenario
// fails on the render, not a lookup. The component's own typed `t(...)` calls
// enforce that every `counselor.*` key exists at typecheck time.
function text(locale: "en" | "vi", key: string): string {
  return ((locale === "en" ? messages.en : messages.vi) as unknown as Record<string, string>)[key] ?? "";
}

const minh: Student = {
  id: "minh",
  displayName: "Minh",
  email: "minh@school.edu.vn",
  grade: 10,
  themes: ["business"],
  hasMap: true,
  review: "needs_discussion",
  saved: 2,
  completed: 1,
};

const tuan: Student = {
  id: "tuan",
  displayName: "Tuan",
  email: "tuan@school.edu.vn",
  grade: 11,
  themes: [],
  hasMap: false,
  review: null,
  saved: 0,
  completed: 0,
};

describe("CounselorView", () => {
  it("Vietnamese cohort", () => {
    const html = renderToStaticMarkup(
      <CounselorView
        locale="vi"
        summary={{
          students: 3,
          withMap: 2,
          unreviewed: 1,
          needsDiscussion: 1,
          topThemes: [{ id: "business", count: 2 }],
          topInterests: [],
        }}
        students={[minh, tuan]}
        grade={null}
        query=""
      />,
    );

    // Summary count and the top theme id render literally.
    expect(html).toContain("3");
    expect(html).toContain("business");

    // Minh's review status and Tuan's missing map use the counselor dictionary.
    expect(html).toContain(text("vi", "counselor.needsDiscussion"));
    expect(html).toContain(text("vi", "counselor.noMap"));

    // Each row links to the student's detail page.
    expect(html).toContain("/counselor/students/minh");
    expect(html).toContain("/counselor/students/tuan");
  });
});

describe("StudentDetail", () => {
  it("detail with an existing review", () => {
    const html = renderToStaticMarkup(
      <StudentDetail
        locale="en"
        student={{ ...minh, themes: ["technology"], review: "needs_discussion" }}
        savedActivities={[{ title: "Reading Buddies", status: "completed" }]}
        note="Let's talk"
      />,
    );

    expect(html).toContain("technology");
    expect(html).toContain("Reading Buddies");
    // Text nodes are escaped: "Let's talk" -> "Let&#x27;s talk".
    expect(html).toContain("Let&#x27;s talk");

    // The current status's radio is checked, the other is not.
    const needs = html.match(/<input[^>]*value="needs_discussion"[^>]*>/)?.[0] ?? "";
    const reviewed = html.match(/<input[^>]*value="reviewed"[^>]*>/)?.[0] ?? "";
    expect(needs).toContain("checked");
    expect(reviewed).not.toContain("checked");

    // Reflections are private and never rendered here.
    expect(html).not.toContain(text("en", "progress.private"));
  });

});

describe("staff readability", () => {
  it("cohort themes and interests use their names, keeping the id for reference", () => {
    const html = renderToStaticMarkup(
      <CounselorView
        locale="en"
        summary={{
          students: 1,
          withMap: 1,
          unreviewed: 0,
          needsDiscussion: 0,
          topThemes: [{ id: "stem-engineering", count: 2 }],
          topInterests: [{ id: "coding", count: 1 }],
        }}
        students={[{ ...minh, themes: ["stem-engineering"] }]}
        grade={null}
        query=""
      />,
    );
    expect(html).toContain("Science &amp; Engineering (2)");
    expect(html).toContain("Technology &amp; Coding (1)");
    expect(html).not.toContain(">stem-engineering");
  });

  it("student detail links back and explains empty sections", () => {
    const html = renderToStaticMarkup(
      <StudentDetail locale="vi" student={{ ...minh, themes: [] }} savedActivities={[]} note="" />,
    );
    expect(html).toContain('href="/counselor"');
    expect(html).toContain(text("vi", "counselor.noThemes"));
    expect(html).toContain(text("vi", "counselor.noSaved"));
  });
});
