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

const ERROR_KEYS: Record<string, MessageKey> = {
  confirm: "settings.error.confirm",
  unavailable: "settings.error.failed",
  forbidden: "settings.error.failed",
  not_found: "settings.error.failed",
  duplicate: "settings.error.failed",
};

function errorKey(code: ProfileErrorCode): MessageKey {
  return `settings.error.${code}` as MessageKey;
}

export function SettingsForm({
  locale,
  profile,
  errors = {},
  saveAction,
  deleteAction,
  error,
}: {
  locale: "en" | "vi";
  profile: SettingsFormProfile;
  errors?: SettingsFormErrors;
  saveAction?: (formData: FormData) => void | Promise<void>;
  deleteAction?: (formData: FormData) => void | Promise<void>;
  error?: string | null;
}) {
  const formError =
    error && error !== "invalid" ? (ERROR_KEYS[error] ?? "settings.error.failed") : undefined;

  return (
    <div>
      <h1>{t(locale, "settings.title")}</h1>

      {formError ? <p role="alert">{t(locale, formError)}</p> : null}

      <form action={saveAction}>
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
      </form>

      <form action={deleteAction}>
        <section className="danger">
          <h2>{t(locale, "settings.deleteAccount")}</h2>
          <p>{t(locale, "settings.deleteWarning")}</p>
          <label htmlFor="deleteConfirmation">{t(locale, "settings.deleteConfirm")}</label>
          <input id="deleteConfirmation" name="confirmation" type="text" />
          <button type="submit">{t(locale, "settings.deleteButton")}</button>
        </section>
      </form>
    </div>
  );
}
