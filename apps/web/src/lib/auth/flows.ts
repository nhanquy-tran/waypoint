export type AuthClient = {
  signInWithOAuth(args: {
    provider: "google";
    options: { redirectTo: string };
  }): Promise<{ data: { url: string | null }; error: unknown }>;
  signInWithPassword(args: { email: string; password: string }): Promise<{ error: unknown }>;
  exchangeCodeForSession(code: string): Promise<{ error: unknown }>;
  signOut(): Promise<{ error: unknown }>;
};

export function safeNext(next: unknown): string {
  if (
    typeof next === "string" &&
    next.startsWith("/") &&
    !next.startsWith("//") &&
    !next.includes("\\")
  ) {
    return next;
  }
  return "/dashboard";
}

export async function startGoogleSignIn(
  auth: AuthClient,
  origin: string,
  next: unknown,
): Promise<{ ok: true; url: string } | { ok: false; error: "oauth_failed" }> {
  const redirectTo = `${origin}/auth/callback?next=${encodeURIComponent(safeNext(next))}`;
  const { data, error } = await auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo },
  });
  if (error || !data.url) {
    return { ok: false, error: "oauth_failed" };
  }
  return { ok: true, url: data.url };
}

export async function signInWithPassword(
  auth: AuthClient,
  input: unknown,
): Promise<{ ok: true } | { ok: false; error: "invalid" | "credentials" }> {
  const credentials = readCredentials(input);
  if (!credentials) {
    return { ok: false, error: "invalid" };
  }
  const { error } = await auth.signInWithPassword(credentials);
  if (error) {
    return { ok: false, error: "credentials" };
  }
  return { ok: true };
}

function readCredentials(input: unknown): { email: string; password: string } | null {
  if (typeof input !== "object" || input === null) {
    return null;
  }
  const { email, password } = input as { email?: unknown; password?: unknown };
  if (typeof email !== "string" || typeof password !== "string") {
    return null;
  }
  const trimmedEmail = email.trim();
  if (
    trimmedEmail.length < 3 ||
    trimmedEmail.length > 254 ||
    trimmedEmail.indexOf("@") === -1 ||
    trimmedEmail.indexOf("@") !== trimmedEmail.lastIndexOf("@")
  ) {
    return null;
  }
  if (password.length < 8 || password.length > 72) {
    return null;
  }
  return { email: trimmedEmail, password };
}

export async function completeSignIn(
  auth: AuthClient,
  code: unknown,
  next: unknown,
): Promise<{ redirect: string }> {
  if (typeof code !== "string" || code === "") {
    return { redirect: "/login?error=callback" };
  }
  const { error } = await auth.exchangeCodeForSession(code);
  if (error) {
    return { redirect: "/login?error=callback" };
  }
  return { redirect: safeNext(next) };
}

export async function signOut(auth: AuthClient): Promise<{ redirect: string }> {
  try {
    await auth.signOut();
  } catch {
    // The route clears the session cookie either way, so we still land on "/".
  }
  return { redirect: "/" };
}
