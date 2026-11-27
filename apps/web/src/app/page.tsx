import { Landing } from "@/components/landing";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  const { lang } = await searchParams;
  const locale = lang === "vi" ? "vi" : "en";
  return <Landing locale={locale} />;
}
