import { AXES, type Axis } from "@waypoint/shared";

export type Point = { x: number; y: number };

const DEGREES_TO_RADIANS = Math.PI / 180;

const clamp01 = (value: number): number => (Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0);

const round2 = (value: number): number => Math.round(value * 100) / 100;

export function radarPoints(
  shape: Record<Axis, number>,
  radius: number,
  center: Point,
): Point[] {
  return AXES.map((axis, index) => {
    const angle = (-90 + index * 60) * DEGREES_TO_RADIANS;
    const offset = radius * clamp01(shape[axis]);
    return {
      x: round2(center.x + offset * Math.cos(angle)),
      y: round2(center.y + offset * Math.sin(angle)),
    };
  });
}

export function polygonPath(points: Point[]): string {
  return `M ${points.map((point) => `${point.x} ${point.y}`).join(" L ")} Z`;
}
