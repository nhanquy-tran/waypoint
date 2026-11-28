import { AXES, t, type Axis, type MessageKey } from "@waypoint/shared";
import { polygonPath, radarPoints, type Point } from "../lib/charts/radar";

const AXIS_LABELS: Record<Axis, MessageKey> = {
  Analytical: "careerMap.axis.Analytical",
  Creative: "careerMap.axis.Creative",
  Communication: "careerMap.axis.Communication",
  Leadership: "careerMap.axis.Leadership",
  Technical: "careerMap.axis.Technical",
  Collaboration: "careerMap.axis.Collaboration",
};

const CENTER: Point = { x: 160, y: 160 };
const RADIUS = 100;
const LABEL_RADIUS = RADIUS + 18;
const GRID_FACTORS = [0.33, 0.66, 1];

const FULL_SHAPE: Record<Axis, number> = {
  Analytical: 1,
  Creative: 1,
  Communication: 1,
  Leadership: 1,
  Technical: 1,
  Collaboration: 1,
};

export function RadarChart({
  locale,
  studentShape,
  themeShape,
}: {
  locale: "en" | "vi";
  studentShape: Record<Axis, number>;
  themeShape: Record<Axis, number>;
}) {
  const studentPoints = radarPoints(studentShape, RADIUS, CENTER);
  const themePoints = radarPoints(themeShape, RADIUS, CENTER);
  const axisPoints = radarPoints(FULL_SHAPE, RADIUS, CENTER);
  const labelPoints = radarPoints(FULL_SHAPE, LABEL_RADIUS, CENTER);

  return (
    <svg viewBox="0 0 320 320" role="img">
      <title>{t(locale, "careerMap.radarTitle")}</title>
      <desc>{t(locale, "careerMap.radarDesc")}</desc>

      {GRID_FACTORS.map((factor) => (
        <path
          key={factor}
          d={polygonPath(radarPoints(FULL_SHAPE, RADIUS * factor, CENTER))}
          fill="none"
          style={{ stroke: "var(--radar-grid, #d5dbe3)" }}
        />
      ))}

      {AXES.map((axis, index) => (
        <line
          key={axis}
          x1={CENTER.x}
          y1={CENTER.y}
          x2={axisPoints[index].x}
          y2={axisPoints[index].y}
          style={{ stroke: "var(--radar-axis, #9aa4b2)" }}
        />
      ))}

      <path
        d={polygonPath(themePoints)}
        fill="var(--radar-themes-fill, rgba(168, 93, 0, 0.15))"
        stroke="var(--radar-themes, #a85d00)"
        strokeDasharray="6 4"
        data-series="themes"
      />
      <path
        d={polygonPath(studentPoints)}
        fill="var(--radar-student-fill, rgba(47, 91, 211, 0.25))"
        stroke="var(--radar-student, #2f5bd3)"
        data-series="student"
      />

      {AXES.map((axis, index) => (
        <text
          key={axis}
          x={labelPoints[index].x}
          y={labelPoints[index].y}
          textAnchor="middle"
          dominantBaseline="middle"
          style={{ fill: "var(--radar-text, #3b4454)" }}
        >
          {t(locale, AXIS_LABELS[axis])}
        </text>
      ))}
    </svg>
  );
}
