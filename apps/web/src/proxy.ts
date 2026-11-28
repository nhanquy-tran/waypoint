import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  guardDecision,
  isStaffPath,
  languageSwitch,
  type GuardUser,
  type UserRole,
} from "@/lib/auth/guard";
import { supabaseEnv } from "@/lib/supabase/env";

function isUserRole(value: unknown): value is UserRole {
  return value === "student" || value === "counselor" || value === "partner" || value === "admin";
}

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const path = request.nextUrl.pathname;
  request.headers.set("x-pathname", path);
  request.headers.set("x-saved", request.nextUrl.searchParams.get("ok") === "1" ? "1" : "");

  let response = NextResponse.next({ request });
  let user: GuardUser | null = null;

  try {
    const { url, anonKey } = supabaseEnv();
    const supabase = createServerClient(url, anonKey, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet, headers) => {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
          for (const [name, value] of Object.entries(headers)) {
            response.headers.set(name, value);
          }
        },
      },
    });

    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    if (authUser !== null) {
      const switchTo = languageSwitch(path, request.nextUrl.search);
      if (switchTo !== null) {
        await supabase.from("profiles").update({ language: switchTo.lang }).eq("id", authUser.id);
        const target = new URL(`${path}${switchTo.search}`, request.url);
        const redirect = NextResponse.redirect(target, 303);
        for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
        return redirect;
      }
      if (isStaffPath(path)) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", authUser.id)
          .maybeSingle();
        if (profile !== null && isUserRole(profile.role)) {
          user = { role: profile.role };
        }
      } else {
        user = { role: "student" };
      }
    }
  } catch {
    // Supabase or environment failure: fall through to the signed-out decision (fail closed).
    user = null;
  }

  const decision = guardDecision(path, user);
  if (decision.action === "allow") {
    return response;
  }

  const redirect = NextResponse.redirect(new URL(decision.to, request.url));
  for (const cookie of response.cookies.getAll()) {
    redirect.cookies.set(cookie);
  }
  return redirect;
}
