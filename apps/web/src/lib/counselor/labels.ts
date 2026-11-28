import { QUESTIONS, THEMES, t, type Locale, type MessageKey } from "@waypoint/shared";

function words(id: string): string {
  return id.replace(/-/g, " ");
}

export function themeLabel(id: string, locale: Locale): string {
  const theme = THEMES.find((candidate) => candidate.id === id);
  return theme ? theme[locale].title : words(id);
}

export function interestLabel(id: string, locale: Locale): string {
  const option = QUESTIONS[0].options.find((candidate) => candidate.id === id);
  return option ? option.label[locale] : words(id);
}

const CATEGORY_KEYS: Record<string, MessageKey> = {
  arts: "activities.category.arts",
  technology: "activities.category.technology",
  academic: "activities.category.academic",
  service: "activities.category.service",
  leadership: "activities.category.leadership",
  business: "activities.category.business",
  sports: "activities.category.sports",
};

export function categoryLabel(category: string, locale: Locale): string {
  const key = CATEGORY_KEYS[category];
  return key ? t(locale, key) : category;
}
