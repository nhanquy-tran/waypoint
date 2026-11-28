import { TASTERS, t } from "@waypoint/shared";

export type TasterListProps = {
  locale: "en" | "vi";
};

export function TasterList({ locale }: TasterListProps) {
  return (
    <div>
      <h1>{t(locale, "try.title")}</h1>
      <p>{t(locale, "try.intro")}</p>
      <ul className="cards taster-cards">
        {TASTERS.map((taster) => (
          <li key={taster.id}>
            <a href={`/try/${taster.id}`}>
              <strong>{taster.title[locale]}</strong>
              {t(locale, "try.minutes")}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
