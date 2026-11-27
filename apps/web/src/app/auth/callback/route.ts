import { NextResponse } from "next/server";
import { completeSignIn } from "@/lib/auth/flows";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request): Promise<Response> {
  const supabase = await createClient();
  const url = new URL(request.url);
  const { redirect } = await completeSignIn(
    supabase.auth,
    url.searchParams.get("code"),
    url.searchParams.get("next"),
  );
  return NextResponse.redirect(new URL(redirect, request.url));
}
