import { redirect } from "next/navigation";
import { LoginView } from "@/components/login-view";
import { safeNext, signInWithPassword } from "@/lib/auth/flows";
import { createClient } from "@/lib/supabase/server";

async function passwordSignIn(formData: FormData) {
  "use server";
  const supabase = await createClient();
  const next = safeNext(formData.get("next"));
  const result = await signInWithPassword(supabase.auth, {
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!result.ok) {
    redirect(`/login?error=${result.error}&next=${encodeURIComponent(next)}`);
  }
  redirect(next);
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    error?: string | string[];
    next?: string | string[];
    lang?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const error = typeof params.error === "string" ? params.error : undefined;
  const next = typeof params.next === "string" ? params.next : undefined;
  const locale = params.lang === "vi" ? "vi" : "en";

  return <LoginView locale={locale} error={error} next={next} passwordAction={passwordSignIn} />;
}
