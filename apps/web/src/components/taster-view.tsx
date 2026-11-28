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
    <form method="get">
      <Link href="/try">{t(locale, "try.back")}</Link>
      <h1>{taster.title[locale]}</h1>
      <p>{taster.read[locale]}</p>

      {taster.questions.map((question) => (
        <section key={question.id}>
          <p>{question.prompt[locale]}</p>
          {question.kind === "choice"
            ? question.options.map((option) => (
                <label key={option.id}>
                  <input
                    type="radio"
                    name={question.id}
                    value={option.id}
                    defaultChecked={answers[question.id] === option.id}
                  />
                  {option.label[locale]}
                </label>
              ))
            : [
                <p key="hint">{t(locale, "try.orderHint")}</p>,
                ...[...question.items]
                  .sort((a, b) => a.id.localeCompare(b.id))
                  .map((item) => {
                    const given = answers[question.id];
                    const position = Array.isArray(given) ? given.indexOf(item.id) + 1 : 0;
                    return (
                      <label key={item.id} data-order-item="">
                        {item.label[locale]}
                        <input
                          type="number"
                          min={1}
                          max={question.items.length}
                          name={`${question.id}-${item.id}`}
                          defaultValue={position > 0 ? position : undefined}
                        />
                      </label>
                    );
                  }),
              ]}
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

      <button type="submit" name="check" value="1">
        {t(locale, "try.check")}
      </button>

      <p>{taster.tryAtHome[locale]}</p>

      <p data-feelings="">
        <Link href="/activities">{t(locale, "try.feel.more")}</Link>
        <Link href="/try">{t(locale, "try.feel.ok")}</Link>
        <Link href="/try">{t(locale, "try.feel.no")}</Link>
      </p>
    </form>
  );
}
