import { t } from "@waypoint/shared";

const FEATURES = [
  { title: "landing.feature1.title", text: "landing.feature1.text" },
  { title: "landing.feature2.title", text: "landing.feature2.text" },
  { title: "landing.feature3.title", text: "landing.feature3.text" },
  { title: "landing.feature4.title", text: "landing.feature4.text" },
] as const;

const STEPS = [
  { title: "landing.step1.title", text: "landing.step1.text" },
  { title: "landing.step2.title", text: "landing.step2.text" },
  { title: "landing.step3.title", text: "landing.step3.text" },
  { title: "landing.step4.title", text: "landing.step4.text" },
] as const;

export function Landing({ locale }: { locale: string }) {
  const otherLocale = locale === "vi" ? "en" : "vi";

  return (
    <main lang={locale}>
      <section>
        <h1>{t(locale, "landing.headline")}</h1>
        <p>{t(locale, "landing.subhead")}</p>
        <a href="/login">{t(locale, "landing.getStarted")}</a>
      </section>

      <section>
        <ul>
          {FEATURES.map(({ title, text }) => (
            <li key={title}>
              <h3>{t(locale, title)}</h3>
              <p>{t(locale, text)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <ol>
          {STEPS.map(({ title, text }) => (
            <li key={title}>
              <h3>{t(locale, title)}</h3>
              <p>{t(locale, text)}</p>
            </li>
          ))}
        </ol>
      </section>

      <footer>
        <a href="/about">{t(locale, "footer.about")}</a>
        <a href="/privacy">{t(locale, "footer.privacy")}</a>
        <a href="/terms">{t(locale, "footer.terms")}</a>
        <a href={`?lang=${otherLocale}`}>{t(locale, "footer.language")}</a>
      </footer>
    </main>
  );
}
