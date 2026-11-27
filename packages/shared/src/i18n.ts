export const LOCALES = ["en", "vi"] as const;
export type Locale = (typeof LOCALES)[number];

const en = {
  "nav.dashboard": "Dashboard",
  "nav.discover": "Discover",
  "nav.careerMap": "Career map",
  "nav.try": "Try a subject",
  "nav.activities": "Activities",
  "nav.progress": "Progress",
  "nav.linkup": "LinkUp",
  "nav.settings": "Settings",
  "landing.headline": "Discover yourself. Find a direction. Try it for real.",
  "landing.getStarted": "Get started",
  "settings.title": "Settings",
  "settings.save": "Save changes",
  "settings.deleteAccount": "Delete my account",
} as const;

export type MessageKey = keyof typeof en;

const vi: Record<MessageKey, string> = {
  "nav.dashboard": "Trang chủ",
  "nav.discover": "Khám phá",
  "nav.careerMap": "Bản đồ nghề nghiệp",
  "nav.try": "Thử môn học",
  "nav.activities": "Hoạt động",
  "nav.progress": "Tiến trình",
  "nav.linkup": "Kết nối",
  "nav.settings": "Cài đặt",
  "landing.headline": "Hiểu mình. Tìm hướng đi. Thử thật.",
  "landing.getStarted": "Bắt đầu",
  "settings.title": "Cài đặt",
  "settings.save": "Lưu thay đổi",
  "settings.deleteAccount": "Xoá tài khoản",
};

export const messages = { en, vi };

export function t(locale: string, key: MessageKey): string {
  return messages[isLocale(locale) ? (locale as Locale) : "en"][key];
}

export function isLocale(locale: string): boolean {
  return (LOCALES as readonly string[]).includes(locale);
}
