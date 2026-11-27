import { TASTERS, t } from "@waypoint/shared";

export type TasterListProps = {
  locale: "en" | "vi";
};

export function TasterList({ locale }: TasterListProps) {
  return (
    <div>
      <p>{t(locale, "try.intro")}</p>
      <ul>
        {TASTERS.map((taster) => (
          <li key={taster.id}>
            <a href={`/try/${taster.id}`}>
              {taster.title[locale]} — {t(locale, "try.minutes")}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
