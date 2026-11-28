import { t, type CareerMap } from "@waypoint/shared";
import { layoutSkillsMap } from "../lib/charts/skills-map";
import { wrapLabel } from "../lib/charts/wrap-label";

const LINE_HEIGHT_EM = 1.15;

// Multi-line SVG label, vertically centred on the parent text's y.
function Lines({ text, x, maxChars }: { text: string; x: number; maxChars: number }) {
  const lines = wrapLabel(text, maxChars);
  const firstDy = -((lines.length - 1) * LINE_HEIGHT_EM) / 2;
  return (
    <>
      {lines.map((line, index) => (
        <tspan
          key={index}
          x={x}
          dy={`${index === 0 ? firstDy : LINE_HEIGHT_EM}em`}
        >
          {line}
        </tspan>
      ))}
    </>
  );
}

export function SkillsMap({
  locale,
  map,
}: {
  locale: "en" | "vi";
  map: CareerMap;
}) {
  const layout = layoutSkillsMap(map);
  const themeById = new Map(layout.themes.map((theme) => [theme.id, theme]));

  return (
    <svg viewBox="0 0 400 400" role="img">
      <title>{t(locale, "careerMap.skillsMapTitle")}</title>

      {layout.themes.map((theme) => (
        <line
          key={theme.id}
          x1={layout.center.x}
          y1={layout.center.y}
          x2={theme.x}
          y2={theme.y}
          className="skills-map-link"
        />
      ))}

      {layout.skills.map((skill) => {
        const theme = themeById.get(skill.theme);
        return (
          <line
            key={skill.anchor}
            x1={theme?.x ?? layout.center.x}
            y1={theme?.y ?? layout.center.y}
            x2={skill.x}
            y2={skill.y}
            className="skills-map-link"
          />
        );
      })}

      <text
        x={layout.center.x}
        y={layout.center.y}
        textAnchor="middle"
        dominantBaseline="middle"
        className="skills-map-centre"
      >
        {t(locale, "careerMap.you")}
      </text>

      {layout.themes.map((theme) => (
        <text
          key={theme.id}
          x={theme.x}
          y={theme.y}
          textAnchor="middle"
          dominantBaseline="middle"
          className="skills-map-theme"
        >
          <Lines text={theme.title} x={theme.x} maxChars={16} />
        </text>
      ))}

      {layout.skills.map((skill) => (
        <a
          key={skill.anchor}
          href={`#${skill.anchor}`}
          className={
            skill.kind === "technical"
              ? "skills-map-skill-technical"
              : "skills-map-skill-soft"
          }
        >
          <text
            x={skill.x}
            y={skill.y}
            textAnchor="middle"
            dominantBaseline="middle"
            className={
              skill.kind === "technical"
                ? "skills-map-skill-technical"
                : "skills-map-skill-soft"
            }
          >
            <Lines text={skill.name} x={skill.x} maxChars={14} />
          </text>
        </a>
      ))}
    </svg>
  );
}
