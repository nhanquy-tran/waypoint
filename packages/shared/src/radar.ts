export const AXES = [
  "Analytical",
  "Creative",
  "Communication",
  "Leadership",
  "Technical",
  "Collaboration",
] as const;

export type Axis = (typeof AXES)[number];

export function studentShape(_input: {
  strengths: string[];
  interests: string[];
}): Record<Axis, number> {
  throw new Error("not implemented");
}

export function themeShape(_themes: Axis[][]): Record<Axis, number> {
  throw new Error("not implemented");
}

export function compareShapes(
  _student: Record<Axis, number>,
  _theme: Record<Axis, number>,
): { gaps: { axis: Axis; gap: number }[] } {
  throw new Error("not implemented");
}
