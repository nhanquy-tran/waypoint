import { z } from "zod";
import { AXES, type Axis } from "./radar";

export type CareerTheme = {
  rank: 1 | 2 | 3;
  id: string;
  title: string;
  why: string;
  subjects: string[];
  technicalSkills: string[];
  softSkills: string[];
  axes: Axis[];
};

export type CareerMap = {
  summary: string;
  themes: [CareerTheme, CareerTheme, CareerTheme];
};

export type ParseCareerMapResult =
  | { ok: true; value: CareerMap }
  | { ok: false; error: string };

const summarySchema = z.string().trim().min(1).max(600);
const titleSchema = z.string().trim().min(1).max(80);
const whySchema = z.string().trim().min(1).max(400);
const listItemSchema = z.string().trim().min(1).max(60);

const idSchema = z
  .string()
  .trim()
  .min(1)
  .max(40)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

const axesSchema = z
  .array(z.enum(AXES))
  .min(1)
  .max(3)
  .refine((values) => new Set(values).size === values.length, {
    message: "must be distinct",
  });

const themeSchema = z.object({
  rank: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  id: idSchema,
  title: titleSchema,
  why: whySchema,
  subjects: z.array(listItemSchema).min(1).max(6),
  technicalSkills: z.array(listItemSchema).min(1).max(8),
  softSkills: z.array(listItemSchema).min(1).max(8),
  axes: axesSchema,
});

const careerMapSchema = z.object({
  summary: summarySchema,
  themes: z.array(themeSchema).length(3),
});

export function parseCareerMap(input: unknown): ParseCareerMapResult {
  const parsed = careerMapSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const path = issue.path.length > 0 ? issue.path.join(".") : "(input)";
    return { ok: false, error: `${path}: ${issue.message}` };
  }

  const { summary, themes } = parsed.data;

  if (new Set(themes.map((theme) => theme.rank)).size !== 3) {
    return { ok: false, error: "themes: ranks must be 1, 2 and 3 once each" };
  }

  if (new Set(themes.map((theme) => theme.id)).size !== 3) {
    return { ok: false, error: "themes: ids must be distinct" };
  }

  const sorted = [...themes].sort((a, b) => a.rank - b.rank);

  return {
    ok: true,
    value: {
      summary,
      themes: sorted as CareerMap["themes"],
    },
  };
}
