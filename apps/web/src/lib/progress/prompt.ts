import { t, type MessageKey } from "@waypoint/shared";

const PROMPT_KEYS: MessageKey[] = [
  "progress.prompt.0",
  "progress.prompt.1",
  "progress.prompt.2",
  "progress.prompt.3",
  "progress.prompt.4",
  "progress.prompt.5",
  "progress.prompt.6",
];

const VIETNAM_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export function dailyPrompt(date: Date, locale: string): string {
  // The day number since 1970-01-01, counted in Asia/Ho_Chi_Minh (UTC+7, no
  // daylight saving), so every instant on the same local day shares a prompt.
  const dayNumber = Math.floor((date.getTime() + VIETNAM_OFFSET_MS) / DAY_MS);
  const index = ((dayNumber % PROMPT_KEYS.length) + PROMPT_KEYS.length) % PROMPT_KEYS.length;
  return t(locale, PROMPT_KEYS[index]);
}
