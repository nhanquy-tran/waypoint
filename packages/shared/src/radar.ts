export const AXES = [
  "Analytical",
  "Creative",
  "Communication",
  "Leadership",
  "Technical",
  "Collaboration",
] as const;

export type Axis = (typeof AXES)[number];

export const STRENGTH_TO_AXIS: Record<string, Axis> = {
  analysis: "Analytical",
  "problem-solving": "Analytical",
  research: "Analytical",
  creativity: "Creative",
  communication: "Communication",
  presenting: "Communication",
  leadership: "Leadership",
  organisation: "Leadership",
  technical: "Technical",
  making: "Technical",
  empathy: "Collaboration",
  teamwork: "Collaboration",
};

const INTEREST_TO_AXIS: Record<string, Axis> = {
  maths: "Analytical",
  science: "Analytical",
  history: "Analytical",
  environment: "Analytical",
  design: "Creative",
  music: "Creative",
  writing: "Communication",
  languages: "Communication",
  business: "Leadership",
  coding: "Technical",
  sport: "Collaboration",
  psychology: "Collaboration",
};

const emptyShape = (): Record<Axis, number> => ({
  Analytical: 0,
  Creative: 0,
  Communication: 0,
  Leadership: 0,
  Technical: 0,
  Collaboration: 0,
});

const round2 = (value: number): number => Math.round(value * 100) / 100;

export function studentShape(input: {
  strengths: string[];
  interests: string[];
}): Record<Axis, number> {
  const raw = emptyShape();

  for (const id of input.strengths) {
    const axis = STRENGTH_TO_AXIS[id];
    if (axis) raw[axis] += 1;
  }

  for (const id of input.interests) {
    const axis = INTEREST_TO_AXIS[id];
    if (axis) raw[axis] += 0.25;
  }

  const largest = Math.max(...AXES.map((axis) => raw[axis]));
  if (largest === 0) return raw;

  const shape = emptyShape();
  for (const axis of AXES) {
    shape[axis] = round2(raw[axis] / largest);
  }
  return shape;
}

export function themeShape(themes: Axis[][]): Record<Axis, number> {
  const raw = emptyShape();

  for (const theme of themes) {
    for (const axis of theme) {
      raw[axis] += 1;
    }
  }

  const largest = Math.max(...AXES.map((axis) => raw[axis]));
  if (largest === 0) return raw;

  const shape = emptyShape();
  for (const axis of AXES) {
    shape[axis] = round2(raw[axis] / largest);
  }
  return shape;
}

export function compareShapes(
  student: Record<Axis, number>,
  theme: Record<Axis, number>,
): { gaps: { axis: Axis; gap: number }[] } {
  const gaps: { axis: Axis; gap: number }[] = [];

  for (const axis of AXES) {
    const gap = theme[axis] - student[axis];
    if (gap > 0) {
      gaps.push({ axis, gap: round2(gap) });
    }
  }

  gaps.sort((a, b) => b.gap - a.gap);
  return { gaps: gaps.slice(0, 3) };
}
