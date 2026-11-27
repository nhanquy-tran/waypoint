import { CAMPUSES, t } from "@waypoint/shared";
import type { Campus, MessageKey, ProfileErrorCode, ProfileField } from "@waypoint/shared";

export type SettingsFormProfile = {
  email: string;
  displayName: string;
  campus: Campus;
  grade: number;
  language: "en" | "vi";
};

export type SettingsFormErrors = Partial<Record<ProfileField, ProfileErrorCode>>;

const GRADES = [6, 7, 8, 9, 10, 11, 12] as const;

function errorKey(code: ProfileErrorCode): MessageKey {
  return `settings.error.${code}` as MessageKey;
}

export function SettingsForm({
  locale,
  profile,
  errors = {},
}: {
  locale: "en" | "vi";
  profile: SettingsFormProfile;
  errors?: SettingsFormErrors;
}) {
  return (
    <div>
      <h1>{t(locale, "settings.title")}</h1>

      <section>
        <label>{t(locale, "settings.email")}</label>
        <p>{profile.email}</p>
        <p>{t(locale, "settings.emailNote")}</p>
      </section>

      <div>
        <label htmlFor="displayName">{t(locale, "settings.displayName")}</label>
        <input id="displayName" name="displayName" defaultValue={profile.displayName} />
        {errors.displayName && <p>{t(locale, errorKey(errors.displayName))}</p>}
      </div>

      <div>
        <label htmlFor="campus">{t(locale, "settings.campus")}</label>
        <select id="campus" name="campus" defaultValue={profile.campus}>
          {CAMPUSES.map((campus) => (
            <option key={campus} value={campus}>
              {campus}
            </option>
          ))}
        </select>
        {errors.campus && <p>{t(locale, errorKey(errors.campus))}</p>}
      </div>

      <div>
        <label htmlFor="grade">{t(locale, "settings.grade")}</label>
        <select id="grade" name="grade" defaultValue={profile.grade}>
          {GRADES.map((grade) => (
            <option key={grade} value={grade}>
              {grade}
            </option>
          ))}
        </select>
        {errors.grade && <p>{t(locale, errorKey(errors.grade))}</p>}
      </div>

      <div>
        <label htmlFor="language">{t(locale, "settings.language")}</label>
        <select id="language" name="language" defaultValue={profile.language}>
          <option value="en">{t(locale, "settings.languageEnglish")}</option>
          <option value="vi">{t(locale, "settings.languageVietnamese")}</option>
        </select>
        {errors.language && <p>{t(locale, errorKey(errors.language))}</p>}
      </div>

      <button type="submit">{t(locale, "settings.save")}</button>

      <section>
        <h2>{t(locale, "settings.deleteAccount")}</h2>
        <p>{t(locale, "settings.deleteWarning")}</p>
        <label htmlFor="deleteConfirmation">{t(locale, "settings.deleteConfirm")}</label>
        <input id="deleteConfirmation" name="deleteConfirmation" type="text" />
        <button type="button">{t(locale, "settings.deleteButton")}</button>
      </section>
    </div>
  );
}
