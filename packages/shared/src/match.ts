import { AXES, type Axis } from "./radar";

export type MatchStudent = {
  themes: string[];
  interests: string[];
  shape: Partial<Record<Axis, number>>;
};

export type MatchScores = {
  similar: number;
  complementary: number;
};

function jaccard(x: string[], y: string[]): number {
  const a = new Set(x);
  const b = new Set(y);
  if (a.size === 0 && b.size === 0) return 0;

  let intersection = 0;
  for (const value of a) {
    if (b.has(value)) intersection += 1;
  }
  return intersection / (a.size + b.size - intersection);
}

function value(shape: Partial<Record<Axis, number>>, axis: Axis): number {
  return shape[axis] ?? 0;
}

function gapAxes(shape: Partial<Record<Axis, number>>): Axis[] {
  return AXES.filter((axis) => value(shape, axis) < 0.5);
}

function cover(a: MatchStudent, b: MatchStudent): number {
  const gaps = gapAxes(a.shape);
  if (gaps.length === 0) return 0;

  const covered = gaps.filter((axis) => value(b.shape, axis) >= 0.5).length;
  return covered / gaps.length;
}

export function matchScores(a: MatchStudent, b: MatchStudent): MatchScores {
  const similar = Math.round(
    100 * (0.6 * jaccard(a.themes, b.themes) + 0.4 * jaccard(a.interests, b.interests)),
  );
  const complementary = Math.round((100 * (cover(a, b) + cover(b, a))) / 2);
  return { similar, complementary };
}
