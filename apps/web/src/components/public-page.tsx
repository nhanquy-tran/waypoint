import { t, type MessageKey } from "@waypoint/shared";

type Page = "about" | "privacy" | "terms";

const SECTIONS: Record<Page, readonly string[]> = {
  about: ["mission", "how", "contact"],
  privacy: ["collect", "use", "who", "ai", "keep", "rights", "contact"],
  terms: ["who", "kind", "ai", "examples", "content", "asis"],
};

export function PublicPage({ locale, page }: { locale: string; page: Page }) {
  const homeHref = locale === "vi" ? "/?lang=vi" : "/";

  return (
    <main lang={locale}>
      <h1>{t(locale, `${page}.title` as MessageKey)}</h1>
      {SECTIONS[page].map((section) => (
        <section key={section}>
          <h2>{t(locale, `${page}.${section}.title` as MessageKey)}</h2>
          <p>{t(locale, `${page}.${section}.body` as MessageKey)}</p>
        </section>
      ))}
      <p>{t(locale, "public.updated")}</p>
      <a href={homeHref}>{t(locale, "public.back")}</a>
    </main>
  );
}
