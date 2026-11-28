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

      <RadarChart locale={locale} studentShape={studentShape} themeShape={themeShape} />

      <SkillsMap locale={locale} map={map} />

      {themes.map((theme) => (
        <section key={theme.id}>
          <h2>
            {theme.rank}. {theme.title}
          </h2>
          <p>{theme.why}</p>

          <h3>{t(locale, "careerMap.subjects")}</h3>
          <ul>
            {theme.subjects.map((subject) => (
              <li key={subject}>{subject}</li>
            ))}
          </ul>

          <h3>{t(locale, "careerMap.technicalSkills")}</h3>
          <ul>
            {theme.technicalSkills.map((skill, index) => (
              <li key={skill} id={skillAnchor(theme.id, index)}>
                {skill}
              </li>
            ))}
          </ul>

          <h3>{t(locale, "careerMap.softSkills")}</h3>
          <ul>
            {theme.softSkills.map((skill, index) => (
              <li key={skill} id={skillAnchor(theme.id, theme.technicalSkills.length + index)}>
                {skill}
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section>
        {AXES.map((axis) => (
          <div key={axis}>
            <span>{t(locale, AXIS_LABELS[axis])}</span>
            <span>{Math.round(studentShape[axis] * 100)}</span>
            <span>{Math.round(themeShape[axis] * 100)}</span>
          </div>
        ))}
      </section>

      <section>
        <h2>{t(locale, "careerMap.gaps")}</h2>
        {gaps.length === 0 ? (
          <p>{t(locale, "careerMap.noGaps")}</p>
        ) : (
          <ul>
            {gaps.map(({ axis, gap }) => (
              <li key={axis}>
                <span>{t(locale, AXIS_LABELS[axis])}</span>
                <span>{Math.round(gap * 100)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p>{t(locale, "careerMap.disclaimer")}</p>
    </div>
  );
}
