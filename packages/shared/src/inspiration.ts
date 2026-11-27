export type InspirationPerson = {
  id: string;
  name: string;
  role: { en: string; vi: string };
  theme: string;
  region: "vietnam" | "international";
  story: { en: string; vi: string };
  link: string;
};

export const PEOPLE: InspirationPerson[] = [];

export function peopleForThemes(themeIds: string[]): InspirationPerson[] {
  void themeIds;
  throw new Error("not implemented");
}
