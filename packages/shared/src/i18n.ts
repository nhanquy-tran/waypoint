export const LOCALES = ["en", "vi"] as const;
export type Locale = (typeof LOCALES)[number];

export const messages = {
  en: {
    "nav.dashboard": "",
    "nav.discover": "",
    "nav.careerMap": "",
    "nav.try": "",
    "nav.activities": "",
    "nav.progress": "",
    "nav.linkup": "",
    "nav.settings": "",
    "landing.headline": "",
    "landing.getStarted": "",
    "settings.title": "",
    "settings.save": "",
    "settings.deleteAccount": "",
  },
  vi: {} as Record<MessageKey, string>,
} as const;

export type MessageKey = keyof typeof messages.en;

export function t(locale: string, key: MessageKey): string {
  throw new Error("not implemented");
}

export function isLocale(locale: string): boolean {
  throw new Error("not implemented");
}
