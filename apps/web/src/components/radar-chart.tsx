import type { Axis } from "@waypoint/shared";

export function RadarChart({
  locale,
  studentShape,
  themeShape,
}: {
  locale: "en" | "vi";
  studentShape: Record<Axis, number>;
  themeShape: Record<Axis, number>;
}) {
  throw new Error(
    `not implemented (${locale}, ${Object.keys(studentShape).length}, ${Object.keys(themeShape).length})`,
  );
}
