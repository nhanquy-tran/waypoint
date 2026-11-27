import Link from "next/link";
import { TASTERS, checkTaster, t } from "@waypoint/shared";

export type TasterViewProps = {
  locale: "en" | "vi";
  id: string;
  answers?: Record<string, string | string[]>;
  checked?: boolean;
};

export function TasterView({
  locale,
  id,
  answers = {},
  checked = false,
}: TasterViewProps) {
  const taster = TASTERS.find((item) => item.id === id);

  if (!taster) {
    return (
      <div>
        <p>{t(locale, "try.notFound")}</p>
        <Link href="/try">{t(locale, "try.back")}</Link>
      </div>
    );
  }

  const result = checked ? checkTaster(id, answers) : undefined;

  return (
    <div>
      <Link href="/try">{t(locale, "try.back")}</Link>
      <h1>{taster.title[locale]}</h1>
      <p>{taster.read[locale]}</p>

      {taster.questions.map((question) => (
        <section key={question.id}>
          <p>{question.prompt[locale]}</p>
          {question.kind === "choice"
            ? question.options.map((option) => (
                <label key={option.id}>
                  <input type="radio" name={question.id} value={option.id} />
                  {option.label[locale]}
                </label>
              ))
            : question.items.map((item) => (
                <label key={item.id}>
                  <input
                    type="number"
                    name={`${question.id}-${item.id}`}
                  />
                  {item.label[locale]}
                </label>
              ))}
        </section>
      ))}

      {result && (
        <section>
          <p>
            {t(locale, "try.score")}: {result.score}/{result.total}
          </p>
          {result.results.map((item) => (
            <p key={item.id}>
              {item.correct
                ? t(locale, "try.correct")
                : t(locale, "try.incorrect")}
            </p>
          ))}
        </section>
      )}

      <p>{taster.tryAtHome[locale]}</p>

      <a href="/activities">{t(locale, "try.feel.more")}</a>
      <button type="button">{t(locale, "try.feel.ok")}</button>
      <Link href="/try">{t(locale, "try.feel.no")}</Link>
    </div>
  );
}
