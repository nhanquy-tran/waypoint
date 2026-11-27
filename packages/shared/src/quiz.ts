import { z } from "zod";

export type QuestionId =
  | "interests"
  | "strengths"
  | "team"
  | "style"
  | "values"
  | "goals";

export type QuestionKind = "multi" | "single";

export interface Question {
  id: QuestionId;
  kind: QuestionKind;
  min: number;
  max: number;
  options: { id: string; label: { en: string; vi: string } }[];
  label: { en: string; vi: string };
}

export type QuizAnswers = {
  interests: string[];
  interestNotes: Record<string, string>;
  strengths: string[];
  team: string;
  style: string;
  values: string[];
  goals: string[];
};

export type QuizErrorCode =
  | "required"
  | "too_many"
  | "unknown_option"
  | "duplicate"
  | "invalid";

export type ValidateAnswersResult =
  | { ok: true; value: QuizAnswers }
  | { ok: false; errors: Partial<Record<QuestionId | "interestNotes", QuizErrorCode>> };

export const QUESTIONS: Question[] = [
  {
    id: "interests",
    kind: "multi",
    min: 1,
    max: 3,
    label: { en: "What are you interested in?", vi: "Bạn quan tâm đến điều gì?" },
    options: [
      { id: "maths", label: { en: "Mathematics & Logic", vi: "Toán học & Logic" } },
      { id: "science", label: { en: "Science & Experiments", vi: "Khoa học & Thí nghiệm" } },
      { id: "writing", label: { en: "Literature & Writing", vi: "Văn học & Viết lách" } },
      { id: "history", label: { en: "History & Social Studies", vi: "Lịch sử & Xã hội học" } },
      { id: "design", label: { en: "Art & Design", vi: "Nghệ thuật & Thiết kế" } },
      { id: "music", label: { en: "Music & Performance", vi: "Âm nhạc & Biểu diễn" } },
      { id: "coding", label: { en: "Technology & Coding", vi: "Công nghệ & Lập trình" } },
      { id: "sport", label: { en: "Sports & Physical Activities", vi: "Thể thao & Hoạt động thể chất" } },
      { id: "business", label: { en: "Business & Economics", vi: "Kinh doanh & Kinh tế" } },
      { id: "languages", label: { en: "Languages & Communication", vi: "Ngôn ngữ & Giao tiếp" } },
      { id: "environment", label: { en: "Environmental Studies", vi: "Nghiên cứu Môi trường" } },
      { id: "psychology", label: { en: "Psychology & Human Behavior", vi: "Tâm lý học & Hành vi con người" } },
    ],
  },
  {
    id: "strengths",
    kind: "multi",
    min: 1,
    max: 3,
    label: { en: "What are you good at?", vi: "Bạn giỏi điều gì?" },
    options: [
      { id: "analysis", label: { en: "Analysis", vi: "Phân tích" } },
      { id: "problem-solving", label: { en: "Problem solving", vi: "Giải quyết vấn đề" } },
      { id: "research", label: { en: "Research", vi: "Nghiên cứu" } },
      { id: "creativity", label: { en: "Creativity", vi: "Sáng tạo" } },
      { id: "communication", label: { en: "Communication", vi: "Giao tiếp" } },
      { id: "presenting", label: { en: "Presenting", vi: "Thuyết trình" } },
      { id: "empathy", label: { en: "Empathy", vi: "Đồng cảm" } },
      { id: "teamwork", label: { en: "Teamwork", vi: "Làm việc nhóm" } },
      { id: "leadership", label: { en: "Leadership", vi: "Lãnh đạo" } },
      { id: "organisation", label: { en: "Organisation", vi: "Tổ chức" } },
      { id: "technical", label: { en: "Technical skills", vi: "Kỹ năng kỹ thuật" } },
      { id: "making", label: { en: "Making & building", vi: "Chế tạo & xây dựng" } },
    ],
  },
  {
    id: "team",
    kind: "single",
    min: 1,
    max: 1,
    label: { en: "How do you like to work in a team?", vi: "Bạn thích làm việc nhóm theo cách nào?" },
    options: [
      { id: "plan", label: { en: "Planning", vi: "Lập kế hoạch" } },
      { id: "ideas", label: { en: "Coming up with ideas", vi: "Nảy ra ý tưởng" } },
      { id: "support", label: { en: "Supporting others", vi: "Hỗ trợ người khác" } },
      { id: "build", label: { en: "Building things", vi: "Xây dựng mọi thứ" } },
      { id: "check", label: { en: "Checking the details", vi: "Kiểm tra chi tiết" } },
    ],
  },
  {
    id: "style",
    kind: "single",
    min: 1,
    max: 1,
    label: { en: "What is your work style?", vi: "Phong cách làm việc của bạn là gì?" },
    options: [
      { id: "planner", label: { en: "Planner", vi: "Người lập kế hoạch" } },
      { id: "flexible", label: { en: "Flexible", vi: "Linh hoạt" } },
      { id: "deadline", label: { en: "Deadline-driven", vi: "Làm theo hạn chót" } },
      { id: "steady", label: { en: "Steady", vi: "Ổn định" } },
    ],
  },
  {
    id: "values",
    kind: "multi",
    min: 1,
    max: 3,
    label: { en: "What matters most to you?", vi: "Điều gì quan trọng nhất với bạn?" },
    options: [
      { id: "helping-people", label: { en: "Helping people", vi: "Giúp đỡ mọi người" } },
      { id: "creativity", label: { en: "Creativity", vi: "Sáng tạo" } },
      { id: "stability", label: { en: "Stability", vi: "Ổn định" } },
      { id: "income", label: { en: "Income", vi: "Thu nhập" } },
      { id: "independence", label: { en: "Independence", vi: "Tự lập" } },
      { id: "learning", label: { en: "Learning", vi: "Học hỏi" } },
      { id: "impact", label: { en: "Impact", vi: "Tạo ảnh hưởng" } },
      { id: "recognition", label: { en: "Recognition", vi: "Sự công nhận" } },
    ],
  },
  {
    id: "goals",
    kind: "multi",
    min: 1,
    max: 3,
    label: { en: "What are your goals?", vi: "Mục tiêu của bạn là gì?" },
    options: [
      { id: "study-abroad", label: { en: "Study abroad", vi: "Du học" } },
      { id: "own-business", label: { en: "Start my own business", vi: "Khởi nghiệp" } },
      { id: "research", label: { en: "Do research", vi: "Làm nghiên cứu" } },
      { id: "help-community", label: { en: "Help my community", vi: "Giúp đỡ cộng đồng" } },
      { id: "creative-work", label: { en: "Do creative work", vi: "Làm công việc sáng tạo" } },
      { id: "tech-career", label: { en: "Work in technology", vi: "Làm việc trong ngành công nghệ" } },
      { id: "lead-team", label: { en: "Lead a team", vi: "Lãnh đạo một đội" } },
      { id: "travel", label: { en: "Travel the world", vi: "Đi khắp thế giới" } },
    ],
  },
];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isMissing = (value: unknown): value is null | undefined =>
  value === null || value === undefined;

const optionEnum = (question: Question) =>
  z.enum(question.options.map((option) => option.id) as [string, ...string[]]);

type MultiResult = { ok: true; value: string[] } | { ok: false; code: QuizErrorCode };
type SingleResult = { ok: true; value: string } | { ok: false; code: QuizErrorCode };

function validateMulti(question: Question, raw: unknown): MultiResult {
  if (isMissing(raw)) return { ok: false, code: "required" };
  if (!Array.isArray(raw)) return { ok: false, code: "invalid" };
  const items: unknown[] = raw;
  if (items.length < question.min) return { ok: false, code: "required" };
  if (items.length > question.max) return { ok: false, code: "too_many" };

  const schema = optionEnum(question);
  for (const item of items) {
    if (typeof item !== "string" || !schema.safeParse(item).success) {
      return { ok: false, code: "unknown_option" };
    }
  }
  if (new Set(items).size !== items.length) {
    return { ok: false, code: "duplicate" };
  }
  return { ok: true, value: items as string[] };
}

function validateSingle(question: Question, raw: unknown): SingleResult {
  if (isMissing(raw)) return { ok: false, code: "required" };
  const schema = optionEnum(question);
  if (typeof raw !== "string" || !schema.safeParse(raw).success) {
    return { ok: false, code: "unknown_option" };
  }
  return { ok: true, value: raw };
}

function validateInterestNotes(
  raw: unknown,
  chosenInterests: string[],
): { ok: true; value: Record<string, string> } | { ok: false } {
  if (isMissing(raw)) return { ok: true, value: {} };
  if (!isRecord(raw)) return { ok: false };

  const notes: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (!chosenInterests.includes(key)) return { ok: false };
    if (typeof value !== "string") return { ok: false };
    const trimmed = value.trim();
    if (trimmed.length === 0) continue;
    if (trimmed.length > 200) return { ok: false };
    notes[key] = trimmed;
  }
  return { ok: true, value: notes };
}

export function validateAnswers(input: unknown): ValidateAnswersResult {
  if (!isRecord(input)) {
    return {
      ok: false,
      errors: {
        interests: "required",
        strengths: "required",
        team: "required",
        style: "required",
        values: "required",
        goals: "required",
      },
    };
  }

  const errors: Partial<Record<QuestionId | "interestNotes", QuizErrorCode>> = {};
  const answerValues: Record<QuestionId, string[] | string> = {
    interests: [],
    strengths: [],
    team: "",
    style: "",
    values: [],
    goals: [],
  };

  for (const question of QUESTIONS) {
    if (question.kind === "multi") {
      const result = validateMulti(question, input[question.id]);
      if (result.ok) {
        answerValues[question.id] = result.value;
      } else {
        errors[question.id] = result.code;
      }
    } else {
      const result = validateSingle(question, input[question.id]);
      if (result.ok) {
        answerValues[question.id] = result.value;
      } else {
        errors[question.id] = result.code;
      }
    }
  }

  const notes = validateInterestNotes(input.interestNotes, answerValues.interests as string[]);
  if (!notes.ok) {
    errors.interestNotes = "invalid";
    return { ok: false, errors };
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      interests: answerValues.interests as string[],
      interestNotes: notes.value,
      strengths: answerValues.strengths as string[],
      team: answerValues.team as string,
      style: answerValues.style as string,
      values: answerValues.values as string[],
      goals: answerValues.goals as string[],
    },
  };
}
