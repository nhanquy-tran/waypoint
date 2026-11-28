import { NextResponse } from "next/server";
import { signOut } from "@/lib/auth/flows";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request): Promise<Response> {
  const supabase = await createClient();
  const { redirect } = await signOut(supabase.auth);
  return NextResponse.redirect(new URL(redirect, request.url), 303);
}
