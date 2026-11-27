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
  void next;
  throw new Error("not implemented");
}

export async function startGoogleSignIn(
  auth: AuthClient,
  origin: string,
  next: unknown,
): Promise<{ ok: true; url: string } | { ok: false; error: "oauth_failed" }> {
  void auth;
  void origin;
  void next;
  throw new Error("not implemented");
}

export async function signInWithPassword(
  auth: AuthClient,
  input: unknown,
): Promise<{ ok: true } | { ok: false; error: "invalid" | "credentials" }> {
  void auth;
  void input;
  throw new Error("not implemented");
}

export async function completeSignIn(
  auth: AuthClient,
  code: unknown,
  next: unknown,
): Promise<{ redirect: string }> {
  void auth;
  void code;
  void next;
  throw new Error("not implemented");
}

export async function signOut(auth: AuthClient): Promise<{ redirect: string }> {
  void auth;
  throw new Error("not implemented");
}
