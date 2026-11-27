import { peopleForThemes, t, type Locale } from "@waypoint/shared";

export type InspirationGalleryProps = {
  locale: Locale;
  themeIds: string[];
};

export function InspirationGallery({
  locale,
  themeIds,
}: InspirationGalleryProps) {
  const people = peopleForThemes(themeIds);

  return (
    <section>
      <h2>{t(locale, "inspo.title")}</h2>
      <p>{t(locale, "inspo.intro")}</p>

      {people.length === 0 ? (
        <p>{t(locale, "inspo.empty")}</p>
      ) : (
        <ul>
          {people.map((person) => (
            <li key={person.id}>
              <h3>
                <a
                  href={person.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {person.name}
                </a>
              </h3>
              <p>{person.role[locale]}</p>
              <p>
                {person.region === "vietnam"
                  ? t(locale, "inspo.region.vietnam")
                  : t(locale, "inspo.region.international")}
              </p>
              <p>{person.story[locale]}</p>
            </li>
          ))}
        </ul>
      )}

      <p>{t(locale, "inspo.externalNote")}</p>
    </section>
  );
}
