import type { CareerMap, CareerTheme } from "./career-map";
import { isLocale, type Locale } from "./i18n";
import { STRENGTH_TO_AXIS, type Axis } from "./radar";

export type RuleBasedAnswers = {
  interests: string[];
  strengths: string[];
  values: string[];
  goals: string[];
};

type Localised = { en: string; vi: string };

type ThemeContent = {
  title: string;
  subjects: string[];
  technicalSkills: string[];
  softSkills: string[];
};

export type RuleBasedTheme = {
  id: string;
  interests: string[];
  axes: Axis[];
  values: string[];
  goals: string[];
  en: ThemeContent;
  vi: ThemeContent;
};

export const THEMES: RuleBasedTheme[] = [
  {
    id: "stem-engineering",
    interests: ["maths", "science", "coding"],
    axes: ["Analytical", "Technical"],
    values: ["learning", "impact"],
    goals: ["research", "tech-career"],
    en: {
      title: "Science & Engineering",
      subjects: ["Maths", "Physics", "Computer Science", "Chemistry"],
      technicalSkills: [
        "Designing experiments",
        "Using formulas",
        "Building models",
        "Coding tools",
      ],
      softSkills: ["Logical thinking", "Attention to detail", "Patience"],
    },
    vi: {
      title: "Khoa học & Kỹ thuật",
      subjects: ["Toán", "Vật lý", "Tin học", "Hoá học"],
      technicalSkills: [
        "Thiết kế thí nghiệm",
        "Dùng công thức",
        "Dựng mô hình",
        "Công cụ lập trình",
      ],
      softSkills: ["Tư duy logic", "Chú ý chi tiết", "Kiên nhẫn"],
    },
  },
  {
    id: "technology",
    interests: ["coding", "maths"],
    axes: ["Technical", "Analytical"],
    values: ["independence", "income"],
    goals: ["tech-career", "own-business"],
    en: {
      title: "Technology & Software",
      subjects: ["Computer Science", "Maths", "Physics"],
      technicalSkills: [
        "Writing code",
        "Debugging",
        "Building apps",
        "Using databases",
      ],
      softSkills: ["Logical thinking", "Problem solving", "Self-learning"],
    },
    vi: {
      title: "Công nghệ & Phần mềm",
      subjects: ["Tin học", "Toán", "Vật lý"],
      technicalSkills: [
        "Viết mã",
        "Sửa lỗi",
        "Xây dựng ứng dụng",
        "Dùng cơ sở dữ liệu",
      ],
      softSkills: ["Tư duy logic", "Giải quyết vấn đề", "Tự học"],
    },
  },
  {
    id: "healthcare",
    interests: ["science", "psychology"],
    axes: ["Analytical", "Collaboration"],
    values: ["helping-people", "stability"],
    goals: ["help-community", "study-abroad"],
    en: {
      title: "Healthcare & Caring",
      subjects: ["Biology", "Chemistry", "Psychology", "Health Science"],
      technicalSkills: [
        "Learning anatomy",
        "First aid",
        "Reading lab results",
        "Recording care",
      ],
      softSkills: ["Empathy", "Communication", "Calm under pressure"],
    },
    vi: {
      title: "Y tế & Chăm sóc",
      subjects: ["Sinh học", "Hoá học", "Tâm lý học", "Khoa học sức khoẻ"],
      technicalSkills: [
        "Học giải phẫu",
        "Sơ cứu",
        "Đọc kết quả xét nghiệm",
        "Ghi chép chăm sóc",
      ],
      softSkills: ["Đồng cảm", "Giao tiếp", "Bình tĩnh trước áp lực"],
    },
  },
  {
    id: "arts-creative",
    interests: ["design", "music", "writing"],
    axes: ["Creative", "Communication"],
    values: ["creativity", "recognition"],
    goals: ["creative-work"],
    en: {
      title: "Arts & Creative Work",
      subjects: ["Art", "Music", "Literature", "Design"],
      technicalSkills: [
        "Drawing",
        "Composing music",
        "Story writing",
        "Digital design",
      ],
      softSkills: ["Imagination", "Self-expression", "Openness to feedback"],
    },
    vi: {
      title: "Nghệ thuật & Sáng tạo",
      subjects: ["Mỹ thuật", "Âm nhạc", "Ngữ văn", "Thiết kế"],
      technicalSkills: [
        "Vẽ",
        "Sáng tác nhạc",
        "Viết truyện",
        "Thiết kế đồ hoạ",
      ],
      softSkills: ["Trí tưởng tượng", "Thể hiện bản thân", "Cởi mở với góp ý"],
    },
  },
  {
    id: "business",
    interests: ["business", "languages"],
    axes: ["Leadership", "Communication"],
    values: ["income", "independence"],
    goals: ["own-business", "lead-team"],
    en: {
      title: "Business & Leadership",
      subjects: ["Economics", "Business Studies", "Languages", "Maths"],
      technicalSkills: [
        "Budgeting",
        "Market research",
        "Negotiating",
        "Planning projects",
      ],
      softSkills: ["Leadership", "Persuasion", "Confidence"],
    },
    vi: {
      title: "Kinh doanh & Lãnh đạo",
      subjects: ["Kinh tế", "Kinh doanh", "Ngoại ngữ", "Toán"],
      technicalSkills: [
        "Lập ngân sách",
        "Nghiên cứu thị trường",
        "Đàm phán",
        "Lập kế hoạch dự án",
      ],
      softSkills: ["Lãnh đạo", "Thuyết phục", "Tự tin"],
    },
  },
  {
    id: "education-social",
    interests: ["psychology", "languages", "history"],
    axes: ["Communication", "Collaboration"],
    values: ["helping-people", "impact"],
    goals: ["help-community", "lead-team"],
    en: {
      title: "Education & Social Impact",
      subjects: ["History", "Psychology", "Literature", "Social Studies"],
      technicalSkills: [
        "Explaining ideas",
        "Lesson planning",
        "Mentoring",
        "Community organising",
      ],
      softSkills: ["Empathy", "Patience", "Clear communication"],
    },
    vi: {
      title: "Giáo dục & Cộng đồng",
      subjects: ["Lịch sử", "Tâm lý học", "Ngữ văn", "Xã hội học"],
      technicalSkills: [
        "Giải thích ý tưởng",
        "Soạn bài",
        "Hướng dẫn",
        "Tổ chức cộng đồng",
      ],
      softSkills: ["Đồng cảm", "Kiên nhẫn", "Giao tiếp rõ ràng"],
    },
  },
  {
    id: "environment",
    interests: ["environment", "science"],
    axes: ["Analytical", "Collaboration"],
    values: ["impact", "learning"],
    goals: ["help-community", "research"],
    en: {
      title: "Environment & Sustainability",
      subjects: ["Biology", "Geography", "Chemistry", "Environmental Science"],
      technicalSkills: [
        "Field sampling",
        "Data logging",
        "Mapping habitats",
        "Lab analysis",
      ],
      softSkills: ["Curiosity", "Care for nature", "Teamwork"],
    },
    vi: {
      title: "Môi trường & Bền vững",
      subjects: ["Sinh học", "Địa lý", "Hoá học", "Khoa học môi trường"],
      technicalSkills: [
        "Lấy mẫu thực địa",
        "Ghi dữ liệu",
        "Lập bản đồ sinh cảnh",
        "Phân tích thí nghiệm",
      ],
      softSkills: ["Tò mò", "Yêu thiên nhiên", "Làm việc nhóm"],
    },
  },
  {
    id: "media-communication",
    interests: ["writing", "languages", "design"],
    axes: ["Communication", "Creative"],
    values: ["creativity", "recognition"],
    goals: ["creative-work", "travel"],
    en: {
      title: "Media & Communication",
      subjects: ["Literature", "Languages", "Media Studies", "Art"],
      technicalSkills: [
        "Writing copy",
        "Editing video",
        "Interviewing",
        "Social media",
      ],
      softSkills: ["Storytelling", "Creativity", "Listening"],
    },
    vi: {
      title: "Truyền thông & Giao tiếp",
      subjects: ["Ngữ văn", "Ngoại ngữ", "Truyền thông", "Mỹ thuật"],
      technicalSkills: [
        "Viết nội dung",
        "Dựng video",
        "Phỏng vấn",
        "Mạng xã hội",
      ],
      softSkills: ["Kể chuyện", "Sáng tạo", "Lắng nghe"],
    },
  },
];

const INTEREST_NAMES: Record<string, Localised> = {
  maths: { en: "maths", vi: "toán học" },
  science: { en: "science", vi: "khoa học" },
  coding: { en: "coding", vi: "lập trình" },
  psychology: { en: "psychology", vi: "tâm lý học" },
  design: { en: "design", vi: "thiết kế" },
  music: { en: "music", vi: "âm nhạc" },
  writing: { en: "writing", vi: "viết lách" },
  business: { en: "business", vi: "kinh doanh" },
  languages: { en: "languages", vi: "ngoại ngữ" },
  history: { en: "history", vi: "lịch sử" },
  environment: { en: "the environment", vi: "môi trường" },
};

const STRENGTH_NAMES: Record<string, Localised> = {
  analysis: { en: "analysis", vi: "phân tích" },
  "problem-solving": { en: "problem solving", vi: "giải quyết vấn đề" },
  research: { en: "research", vi: "nghiên cứu" },
  creativity: { en: "creativity", vi: "sáng tạo" },
  communication: { en: "communication", vi: "giao tiếp" },
  presenting: { en: "presenting", vi: "thuyết trình" },
  leadership: { en: "leadership", vi: "lãnh đạo" },
  organisation: { en: "organisation", vi: "tổ chức" },
  technical: { en: "technical skills", vi: "kỹ năng kỹ thuật" },
  making: { en: "making things", vi: "chế tạo" },
  empathy: { en: "empathy", vi: "đồng cảm" },
  teamwork: { en: "teamwork", vi: "làm việc nhóm" },
};

type Rank = 1 | 2 | 3;

function scoreTheme(theme: RuleBasedTheme, answers: RuleBasedAnswers): number {
  let score = 0;

  for (const id of answers.interests) {
    if (theme.interests.includes(id)) score += 3;
  }

  for (const id of answers.strengths) {
    const axis = STRENGTH_TO_AXIS[id];
    if (axis && theme.axes.includes(axis)) score += 2;
  }

  for (const id of answers.values) {
    if (theme.values.includes(id)) score += 1;
  }

  for (const id of answers.goals) {
    if (theme.goals.includes(id)) score += 1;
  }

  return score;
}

function joinList(words: string[], lang: Locale): string {
  if (words.length === 0) return "";
  if (words.length === 1) return words[0];
  if (words.length === 2) {
    return lang === "vi" ? `${words[0]} và ${words[1]}` : `${words[0]} and ${words[1]}`;
  }
  const head = words.slice(0, -1).join(", ");
  const last = words[words.length - 1];
  return lang === "vi" ? `${head} và ${last}` : `${head}, and ${last}`;
}

function nameList(ids: string[], names: Record<string, Localised>, lang: Locale): string {
  return joinList(ids.map((id) => names[id]?.[lang] ?? id), lang);
}

function buildWhy(
  interests: string[],
  strengths: string[],
  lang: Locale,
): string {
  const interestList = nameList(interests, INTEREST_NAMES, lang);
  const strengthList = nameList(strengths, STRENGTH_NAMES, lang);

  if (lang === "vi") {
    if (interestList && strengthList) {
      return `Bạn thích ${interestList}, và thế mạnh về ${strengthList} của bạn phù hợp với hướng này.`;
    }
    if (interestList) {
      return `Bạn thích ${interestList}, điều này phù hợp với hướng này.`;
    }
    if (strengthList) {
      return `Thế mạnh về ${strengthList} của bạn phù hợp với hướng này.`;
    }
    return "Đây là một hướng tốt để bạn bắt đầu khám phá.";
  }

  if (interestList && strengthList) {
    return `You enjoy ${interestList}, and your strengths in ${strengthList} fit this theme.`;
  }
  if (interestList) {
    return `You enjoy ${interestList}, which fits this theme.`;
  }
  if (strengthList) {
    return `Your strengths in ${strengthList} fit this theme.`;
  }
  return "This theme is a good starting point to explore.";
}

function buildSummary(lang: Locale): string {
  return lang === "vi"
    ? "Bản đồ này được tạo từ câu trả lời của bạn mà không dùng AI."
    : "This map was created from your answers without using AI.";
}

function buildTheme(
  theme: RuleBasedTheme,
  answers: RuleBasedAnswers,
  rank: Rank,
  lang: Locale,
): CareerTheme {
  const content = theme[lang];
  const matchingInterests = theme.interests.filter((id) =>
    answers.interests.includes(id),
  );
  const matchingStrengths = answers.strengths.filter((id) => {
    const axis = STRENGTH_TO_AXIS[id];
    return axis !== undefined && theme.axes.includes(axis);
  });

  return {
    rank,
    id: theme.id,
    title: content.title,
    why: buildWhy(matchingInterests, matchingStrengths, lang),
    subjects: content.subjects,
    technicalSkills: content.technicalSkills,
    softSkills: content.softSkills,
    axes: theme.axes,
  };
}

export function buildRuleBasedMap(
  answers: RuleBasedAnswers,
  locale?: string,
): CareerMap {
  const lang: Locale =
    typeof locale === "string" && isLocale(locale) ? (locale as Locale) : "en";

  const ranked = THEMES.map((theme, index) => ({
    theme,
    score: scoreTheme(theme, answers),
    index,
  }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, 3);

  const themes = ranked.map((entry, index) =>
    buildTheme(entry.theme, answers, (index + 1) as Rank, lang),
  );

  return {
    summary: buildSummary(lang),
    themes: themes as CareerMap["themes"],
  };
}
