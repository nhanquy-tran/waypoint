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

export const STEPS: Step[] = [];

export function gettingStarted(
  _state: GettingStartedState,
): GettingStartedResult {
  throw new Error("not implemented");
}
