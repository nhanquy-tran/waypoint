import { LoginView } from "@/components/login-view";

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

  return <LoginView locale={locale} error={error} next={next} />;
}
