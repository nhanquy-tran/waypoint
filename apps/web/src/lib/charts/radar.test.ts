import { describe, expect, it } from "vitest";
import { type Axis } from "@waypoint/shared";
import { polygonPath, radarPoints } from "./radar";

describe("radarPoints", () => {
  it("points and path", () => {
    const shape: Record<Axis, number> = {
      Analytical: 1,
      Creative: 0.5,
      Communication: 0,
      Leadership: 2,
      Technical: 0,
      Collaboration: 0,
    };

    const points = radarPoints(shape, 100, { x: 160, y: 160 });

    // Axis i sits at -90° + i*60°; point = center + radius * clamp(value) * (cos, sin).
    // Analytical (i=0, -90°, 1): 160 + 100*cos(-90°)=160, 160 + 100*sin(-90°)=60.
    expect(points[0]).toEqual({ x: 160, y: 60 });
    // Creative (i=1, -30°, 0.5): 160 + 50*cos(-30°)=203.30, 160 + 50*sin(-30°)=135.
    expect(points[1]).toEqual({ x: 203.3, y: 135 });
    // Leadership (i=3, 90°, 2 clamped to 1): 160, 160 + 100*sin(90°)=260.
    expect(points[3]).toEqual({ x: 160, y: 260 });
    // Communication (i=2), Technical (i=4) and Collaboration (i=5) are 0, so they stay at the centre.
    expect(points[2]).toEqual({ x: 160, y: 160 });
    expect(points[4]).toEqual({ x: 160, y: 160 });
    expect(points[5]).toEqual({ x: 160, y: 160 });
    expect(points).toHaveLength(6);

    const path = polygonPath(points);
    // Path is "M x0 y0 L x1 y1 … Z"; the scenario pins only its start and end.
    expect(path.startsWith("M 160 60")).toBe(true);
    expect(path.endsWith("Z")).toBe(true);
  });
});
