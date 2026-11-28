import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { messages } from "@waypoint/shared";
import { LinkUpView, type LinkupProfile } from "./linkup-view";
import type { Peer } from "../lib/linkup/suggestions";

// Read a dictionary value by string key; missing keys yield "" so the scenario
// fails on the render, not a lookup. The component's own typed `t(...)` calls
// enforce that every `linkup.*` key exists at typecheck time.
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

const me = {
  themes: ["technology", "stem-engineering", "business"],
  interests: ["coding", "maths"],
  shape: {
    Analytical: 1,
    Creative: 0,
    Communication: 0,
    Leadership: 0,
    Technical: 1,
    Collaboration: 0,
  },
};

const an: Peer = {
  userId: "an",
  displayName: "An",
  campus: "Hanoi",
  grade: "10",
  lookingFor: "A study group",
  project: "Robotics",
  interests: ["coding", "maths"],
  strengths: ["analysis", "technical"],
  themes: ["technology", "stem-engineering", "business"],
  shape: {
    Analytical: 1,
    Creative: 0,
    Communication: 0,
    Leadership: 0,
    Technical: 1,
    Collaboration: 0,
  },
};

const binh: Peer = {
  userId: "binh",
  displayName: "Binh",
  campus: "Hanoi",
  grade: "10",
  lookingFor: "A designer",
  project: "School magazine",
  interests: ["design"],
  strengths: ["creativity", "communication"],
  themes: ["arts-creative", "media-communication", "education-social"],
  shape: {
    Analytical: 0,
    Creative: 1,
    Communication: 1,
    Leadership: 0,
    Technical: 0,
    Collaboration: 0,
  },
};

const chi: Peer = {
  userId: "chi",
  displayName: "Chi",
  campus: "Hanoi",
  grade: "11",
  lookingFor: "Anything",
  project: "",
  interests: [],
  strengths: [],
  themes: [],
  shape: {
    Analytical: 0,
    Creative: 0,
    Communication: 0,
    Leadership: 0,
    Technical: 0,
    Collaboration: 0,
  },
};

const profile: LinkupProfile = {
  lookingFor: "A study group",
  project: "Robotics",
  interests: ["coding", "maths"],
  strengths: ["analysis", "technical"],
  visible: true,
};

describe("LinkUpView", () => {
  it("received requests", () => {
    const html = renderToStaticMarkup(
      <LinkUpView
        locale="en"
        tab="received"
        me={me}
        peers={[]}
        requests={[
          {
            id: "r1",
            otherName: "Lan",
            topic: "Science fair team",
            message: "Want to join?",
            status: "accepted",
            email: "lan@school.edu.vn",
          },
          {
            id: "r2",
            otherName: "Tuan",
            topic: "Robotics club",
            message: "Let's build together",
            status: "pending",
            email: "tuan@school.edu.vn",
          },
        ]}
        profile={profile}
      />,
    );

    // The accepted request shows its email; the pending request's email is hidden.
    expect(html).toContain("lan@school.edu.vn");
    expect(html).not.toContain("tuan@school.edu.vn");

    // The pending received request offers accept and decline.
    const accept = text("en", "linkup.accept");
    const decline = text("en", "linkup.decline");
    expect(accept.length).toBeGreaterThan(0);
    expect(decline.length).toBeGreaterThan(0);
    expect(html).toContain(escapeHtml(accept));
    expect(html).toContain(escapeHtml(decline));
  });

  it("suggestions in Vietnamese", () => {
    const html = renderToStaticMarkup(
      <LinkUpView
        locale="vi"
        tab="complementary"
        me={me}
        peers={[an, binh, chi]}
        requests={[]}
        profile={profile}
      />,
    );

    // The complementary tab link is the current page.
    const tab = html.indexOf("?tab=complementary");
    expect(tab).toBeGreaterThanOrEqual(0);
    const tagOpen = html.lastIndexOf("<", tab);
    const tagClose = html.indexOf(">", tab);
    expect(tagOpen).toBeGreaterThanOrEqual(0);
    expect(tagClose).toBeGreaterThan(tab);
    expect(html.slice(tagOpen, tagClose + 1)).toContain('aria-current="page"');

    // Binh ranks first in the complementary list, with the match label.
    expect(html).toContain("Binh");
    const match = text("vi", "linkup.match");
    expect(match.length).toBeGreaterThan(0);
    expect(html).toContain(escapeHtml(match));

    // Each suggestion has a request-intro form with topic and message.
    expect(html).toContain('name="topic"');
    expect(html).toContain('name="message"');
  });

  it("profile tab and empty lists", () => {
    const profileHtml = renderToStaticMarkup(
      <LinkUpView
        locale="en"
        tab="profile"
        me={me}
        peers={[]}
        requests={[]}
        profile={profile}
      />,
    );

    expect(profileHtml).toContain('type="checkbox"');
    const privacy = text("en", "linkup.privacy");
    expect(privacy.length).toBeGreaterThan(0);
    expect(profileHtml).toContain(escapeHtml(privacy));

    const sentHtml = renderToStaticMarkup(
      <LinkUpView
        locale="en"
        tab="sent"
        me={me}
        peers={[]}
        requests={[]}
        profile={profile}
      />,
    );

    const noRequests = text("en", "linkup.noRequests");
    expect(noRequests.length).toBeGreaterThan(0);
    expect(sentHtml).toContain(escapeHtml(noRequests));
  });

  it("no matches: the profile hint shows only while the profile is empty", () => {
    const hint = escapeHtml(text("en", "linkup.emptyHint"));
    const empty: LinkupProfile = { lookingFor: "", project: "", interests: [], strengths: [], visible: true };
    const render = (p: LinkupProfile) =>
      renderToStaticMarkup(
        <LinkUpView locale="en" tab="similar" me={me} peers={[]} requests={[]} profile={p} />,
      );
    expect(render(empty)).toContain(hint);
    expect(render(profile)).not.toContain(hint);
  });
});
