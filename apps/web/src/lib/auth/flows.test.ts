import { describe, expect, it } from "vitest";
import {
  completeSignIn,
  safeNext,
  signInWithPassword,
  signOut,
  startGoogleSignIn,
  type AuthClient,
} from "./flows";

function makeAuth(overrides: Partial<AuthClient> = {}): AuthClient {
  return {
    signInWithOAuth: async () => ({ data: { url: null }, error: null }),
    signInWithPassword: async () => ({ error: null }),
    exchangeCodeForSession: async () => ({ error: null }),
    signOut: async () => ({ error: null }),
    ...overrides,
  };
}

describe("flows", () => {
  it("safe and unsafe targets", () => {
    // safeNext keeps only a path that starts with a single "/" and contains
    // no "\"; every other value collapses to the dashboard.
    expect(safeNext("/career-map")).toBe("/career-map");
    expect(safeNext("//evil.example")).toBe("/dashboard");
    expect(safeNext("https://evil.example")).toBe("/dashboard");
    expect(safeNext("/\\evil")).toBe("/dashboard");
    expect(safeNext(undefined)).toBe("/dashboard");
  });

  it("start and failure", async () => {
    let redirectTo = "";
    const okAuth = makeAuth({
      signInWithOAuth: async ({ options }) => {
        redirectTo = options.redirectTo;
        return { data: { url: "https://accounts.example/x" }, error: null };
      },
    });
    const failAuth = makeAuth({
      signInWithOAuth: async () => ({ data: { url: null }, error: new Error("oauth down") }),
    });

    const first = await startGoogleSignIn(okAuth, "https://app.example", "//evil");
    expect(first).toEqual({ ok: true, url: "https://accounts.example/x" });
    // "//evil" is unsafe, so safeNext turns it into "/dashboard" before it is
    // encoded into the callback query (encodeURIComponent("/dashboard")).
    expect(redirectTo).toBe("https://app.example/auth/callback?next=%2Fdashboard");

    const second = await startGoogleSignIn(failAuth, "https://app.example", "//evil");
    expect(second).toEqual({ ok: false, error: "oauth_failed" });
  });

  it("invalid, wrong and right", async () => {
    let calls = 0;
    const auth = makeAuth({
      signInWithPassword: async ({ password }) => {
        calls += 1;
        return { error: password === "wrongpass1" ? new Error("bad password") : null };
      },
    });

    // "minh" has no "@", so it is refused before any client call.
    const invalid = await signInWithPassword(auth, { email: "minh", password: "secret123" });
    expect(invalid).toEqual({ ok: false, error: "invalid" });
    expect(calls).toBe(0);

    const wrong = await signInWithPassword(auth, {
      email: "minh@school.edu.vn",
      password: "wrongpass1",
    });
    expect(wrong).toEqual({ ok: false, error: "credentials" });
    expect(calls).toBe(1);

    const right = await signInWithPassword(auth, {
      email: "minh@school.edu.vn",
      password: "rightpass1",
    });
    expect(right).toEqual({ ok: true });
    expect(calls).toBe(2);
  });

  it("callback and sign-out", async () => {
    const okAuth = makeAuth();
    const failExchange = makeAuth({
      exchangeCodeForSession: async () => ({ error: new Error("bad code") }),
    });
    const failSignOut = makeAuth({
      signOut: async () => ({ error: new Error("down") }),
    });

    expect(await completeSignIn(okAuth, "abc", "/progress")).toEqual({ redirect: "/progress" });
    expect(await completeSignIn(failExchange, "abc", "/progress")).toEqual({
      redirect: "/login?error=callback",
    });
    expect(await completeSignIn(okAuth, undefined, "/progress")).toEqual({
      redirect: "/login?error=callback",
    });
    // Sign-out still lands on "/" even when the client call fails.
    expect(await signOut(failSignOut)).toEqual({ redirect: "/" });
  });
});
