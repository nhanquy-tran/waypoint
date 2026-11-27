import type { Axis, CareerMap } from "@waypoint/shared";

export function CareerMapView(props: {
  locale: "en" | "vi";
  map: CareerMap;
  source: "ai" | "rules";
  studentShape: Record<Axis, number>;
  themeShape: Record<Axis, number>;
}) {
  throw new Error(`not implemented: CareerMapView (${props.locale}, ${props.source})`);
}
