export type LocalisedText = { en: string; vi: string };

export type ChoiceTasterQuestion = {
  id: string;
  kind: "choice";
  prompt: LocalisedText;
  options: { id: string; label: LocalisedText }[];
  answer: string;
};

export type OrderTasterQuestion = {
  id: string;
  kind: "order";
  prompt: LocalisedText;
  items: { id: string; label: LocalisedText }[];
  answer: string[];
};

export type TasterQuestion = ChoiceTasterQuestion | OrderTasterQuestion;

export type Taster = {
  id: string;
  title: LocalisedText;
  minutes: number;
  read: LocalisedText;
  questions: TasterQuestion[];
  tryAtHome: LocalisedText;
};

export const TASTERS: Taster[] = [];

export type TasterResult = {
  score: number;
  total: number;
  results: { id: string; correct: boolean }[];
};

export function checkTaster(
  _id: string,
  _answers: Record<string, string | string[]>,
): TasterResult {
  throw new Error("not implemented");
}
