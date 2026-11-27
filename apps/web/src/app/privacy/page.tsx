import { PublicPage } from "@/components/public-page";

export default async function PrivacyPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  const { lang } = await searchParams;
  const locale = lang === "vi" ? "vi" : "en";
  return <PublicPage locale={locale} page="privacy" />;
}
