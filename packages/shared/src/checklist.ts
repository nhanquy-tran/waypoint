export type StepId =
  | "sign-in"
  | "profile"
  | "quiz"
  | "career-map"
  | "save-activity";

export type Step = {
  id: StepId;
  label: { en: string; vi: string };
};

export type GettingStartedState = {
  signedIn: boolean;
  profileComplete: boolean;
  quizDone: boolean;
  mapViewed: boolean;
  activitySaved: boolean;
};

export type GettingStartedResult = {
  steps: { id: StepId; done: boolean }[];
  doneCount: number;
  total: 5;
  next: StepId | null;
};

export const STEPS: Step[] = [
  {
    id: "sign-in",
    label: {
      en: "Sign in with your Google account",
      vi: "Đăng nhập bằng tài khoản Google của bạn",
    },
  },
  {
    id: "profile",
    label: { en: "Complete your profile", vi: "Hoàn thiện hồ sơ của bạn" },
  },
  {
    id: "quiz",
    label: {
      en: "Complete the Discover quiz",
      vi: "Hoàn thành bài trắc nghiệm Khám phá",
    },
  },
  {
    id: "career-map",
    label: {
      en: "View your career map",
      vi: "Xem bản đồ nghề nghiệp của bạn",
    },
  },
  {
    id: "save-activity",
    label: {
      en: "Save an activity to your path",
      vi: "Lưu một hoạt động vào lộ trình của bạn",
    },
  },
];

const FLAG_BY_STEP: Record<StepId, keyof GettingStartedState> = {
  "sign-in": "signedIn",
  profile: "profileComplete",
  quiz: "quizDone",
  "career-map": "mapViewed",
  "save-activity": "activitySaved",
};

export function gettingStarted(
  state: GettingStartedState,
): GettingStartedResult {
  const steps = STEPS.map((step) => ({
    id: step.id,
    done: state[FLAG_BY_STEP[step.id]],
  }));

  return {
    steps,
    doneCount: steps.filter((step) => step.done).length,
    total: 5,
    next: steps.find((step) => !step.done)?.id ?? null,
  };
}
