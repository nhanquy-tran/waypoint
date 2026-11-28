import type { Axis } from "@waypoint/shared";

export type Point = { x: number; y: number };

export function radarPoints(
  shape: Record<Axis, number>,
  radius: number,
  center: Point,
): Point[] {
  throw new Error(
    `not implemented (${Object.keys(shape).length} axes, radius ${radius}, center ${center.x},${center.y})`,
  );
}

export function polygonPath(points: Point[]): string {
  throw new Error(`not implemented (${points.length} points)`);
}
