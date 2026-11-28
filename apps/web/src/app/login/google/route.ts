import { NextResponse } from "next/server";
import { startGoogleSignIn } from "@/lib/auth/flows";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request): Promise<Response> {
  const supabase = await createClient();
  const formData = await request.formData();
  const next = formData.get("next");
  const nextValue = typeof next === "string" ? next : undefined;

  const result = await startGoogleSignIn(
    supabase.auth,
    new URL(request.url).origin,
    nextValue,
  );

  if (result.ok) {
    return NextResponse.redirect(result.url, 303);
  }
  return NextResponse.redirect(new URL("/login?error=oauth_failed", request.url), 303);
}
