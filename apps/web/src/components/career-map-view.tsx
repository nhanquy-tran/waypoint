import {
  AXES,
  compareShapes,
  t,
  type Axis,
  type CareerMap,
  type MessageKey,
} from "@waypoint/shared";
import { RadarChart } from "./radar-chart";
import { SkillsMap } from "./skills-map";

const AXIS_LABELS: Record<Axis, MessageKey> = {
  Analytical: "careerMap.axis.Analytical",
  Creative: "careerMap.axis.Creative",
  Communication: "careerMap.axis.Communication",
  Leadership: "careerMap.axis.Leadership",
  Technical: "careerMap.axis.Technical",
  Collaboration: "careerMap.axis.Collaboration",
};

// Matches layoutSkillsMap: technical skills first, then soft, numbered per theme (#159).
function skillAnchor(themeId: string, index: number): string | undefined {
  return index < 6 ? `skill-${themeId}-${index}` : undefined;
}

export function CareerMapView({
  locale,
  map,
  source,
  studentShape,
  themeShape,
}: {
  locale: "en" | "vi";
  map: CareerMap;
  source: "ai" | "rules";
  studentShape: Record<Axis, number>;
  themeShape: Record<Axis, number>;
}) {
  const themes = [...map.themes].sort((a, b) => a.rank - b.rank);
  const { gaps } = compareShapes(studentShape, themeShape);

  return (
    <div>
      <h1>{t(locale, "careerMap.title")}</h1>
      <p>{map.summary}</p>
      {source === "rules" && <p>{t(locale, "careerMap.rulesNotice")}</p>}

      <div className="charts">
        <figure>
          <RadarChart
            locale={locale}
            studentShape={studentShape}
            themeShape={themeShape}
          />
          <figcaption className="legend">
            <span data-series="student">
              {t(locale, "careerMap.legend.you")}
            </span>
            <span data-series="themes">
              {t(locale, "careerMap.legend.themes")}
            </span>
          </figcaption>
        </figure>
        <figure>
          <SkillsMap locale={locale} map={map} />
          <figcaption className="legend">
            <span data-series="technical">
              {t(locale, "careerMap.technicalSkills")}
            </span>
            <span data-series="soft">{t(locale, "careerMap.softSkills")}</span>
          </figcaption>
        </figure>
      </div>

      {themes.map((theme) => (
        <section key={theme.id} className="theme-card">
          <h2>
            {theme.rank}. {theme.title}
          </h2>
          <p>{theme.why}</p>

          <div className="theme-lists">
            <div>
              <h3>{t(locale, "careerMap.subjects")}</h3>
              <ul>
                {theme.subjects.map((subject) => (
                  <li key={subject}>{subject}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3>{t(locale, "careerMap.technicalSkills")}</h3>
              <ul>
                {theme.technicalSkills.map((skill, index) => (
                  <li key={skill} id={skillAnchor(theme.id, index)}>
                    {skill}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3>{t(locale, "careerMap.softSkills")}</h3>
              <ul>
                {theme.softSkills.map((skill, index) => (
                  <li
                    key={skill}
                    id={skillAnchor(
                      theme.id,
                      theme.technicalSkills.length + index,
                    )}
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      ))}

      <section>
        <h2>{t(locale, "careerMap.values.title")}</h2>
        <table>
          <thead>
            <tr>
              <th scope="col"></th>
              <th scope="col">{t(locale, "careerMap.legend.you")}</th>
              <th scope="col">{t(locale, "careerMap.legend.themes")}</th>
            </tr>
          </thead>
          <tbody>
            {AXES.map((axis) => (
              <tr key={axis}>
                <th scope="row">{t(locale, AXIS_LABELS[axis])}</th>
                <td>{Math.round(studentShape[axis] * 100)}</td>
                <td>{Math.round(themeShape[axis] * 100)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>{t(locale, "careerMap.gaps")}</h2>
        {gaps.length === 0 ? (
          <p>{t(locale, "careerMap.noGaps")}</p>
        ) : (
          <ul>
            {gaps.map(({ axis, gap }) => (
              <li key={axis}>
                <strong>{t(locale, AXIS_LABELS[axis])}</strong>{" "}
                <span>
                  {t(locale, "careerMap.gapPoints").replace(
                    "{n}",
                    String(Math.round(gap * 100)),
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p>{t(locale, "careerMap.disclaimer")}</p>
    </div>
  );
}
