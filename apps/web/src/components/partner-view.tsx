import { t } from "@waypoint/shared";
import { ACTIVITY_CATEGORIES } from "../lib/actions/staff";

export type PartnerOrganisation = {
  id?: string;
  name: string;
  logoEmoji: string;
  blurb: string;
  contactEmail: string;
  website: string;
};

export type PartnerActivityStat = {
  activityId: string;
  title: string;
  saved: number;
  completed: number;
  students: number;
};

export type PartnerViewProps = {
  locale: "en" | "vi";
  organisation: PartnerOrganisation | null;
  stats: PartnerActivityStat[];
  error?: string | null;
  action?: (formData: FormData) => void | Promise<void>;
  addActivityAction?: (formData: FormData) => void | Promise<void>;
};

export function PartnerView({
  locale,
  organisation,
  stats,
  error,
  action,
  addActivityAction,
}: PartnerViewProps) {
  return (
    <div>
      <h1>{t(locale, "nav.partner")}</h1>

      {error ? (
        <p role="alert">
          {t(locale, error === "invalid" ? "partner.error.invalid" : "partner.error.failed")}
        </p>
      ) : null}

      {organisation === null && <p>{t(locale, "partner.createIntro")}</p>}

      <form method="post" action={action}>
        {organisation?.id !== undefined && (
          <input type="hidden" name="id" value={organisation.id} />
        )}
        <label>
          {t(locale, "partner.name")}
          <input name="name" maxLength={80} defaultValue={organisation?.name ?? ""} />
        </label>
        <label>
          {t(locale, "partner.logoEmoji")}
          <input name="logoEmoji" maxLength={8} defaultValue={organisation?.logoEmoji ?? ""} />
        </label>
        <label>
          {t(locale, "partner.blurb")}
          <textarea name="blurb" maxLength={300} defaultValue={organisation?.blurb ?? ""} />
        </label>
        <label>
          {t(locale, "partner.contactEmail")}
          <input
            type="email"
            name="contactEmail"
            defaultValue={organisation?.contactEmail ?? ""}
          />
        </label>
        <label>
          {t(locale, "partner.website")}
          <input type="url" name="website" defaultValue={organisation?.website ?? ""} />
        </label>
        <button type="submit">{t(locale, "partner.save")}</button>
      </form>

      {organisation !== null && (
        <form method="post" action={addActivityAction}>
          <input type="hidden" name="organisationId" value={organisation.id ?? ""} />
          <label>
            {t(locale, "partner.activityTitle")}
            <input name="title" maxLength={120} />
          </label>
          <label>
            {t(locale, "partner.activitySummary")}
            <textarea name="summary" maxLength={500} />
          </label>
          <label>
            {t(locale, "partner.activityCategory")}
            <select name="category" defaultValue={ACTIVITY_CATEGORIES[0]}>
              {ACTIVITY_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t(locale, "partner.activityCommitment")}
            <input name="commitment" maxLength={60} />
          </label>
          <label>
            {t(locale, "partner.activitySkills")}
            <input name="skills" />
          </label>
          <button type="submit">{t(locale, "partner.addActivity")}</button>
        </form>
      )}

      <section>
        <h2>{t(locale, "partner.activities")}</h2>
        {stats.length === 0 ? (
          <p>{t(locale, "partner.noActivities")}</p>
        ) : (
          <ul>
            {stats.map((stat) => {
              const completion =
                stat.saved === 0 ? 0 : Math.round((100 * stat.completed) / stat.saved);
              return (
                <li key={stat.activityId}>
                  <span>{stat.title}</span>
                  <span>
                    {t(locale, "partner.saved")}: {stat.saved}
                  </span>
                  <span>
                    {t(locale, "partner.completed")}: {stat.completed}
                  </span>
                  <span>
                    {t(locale, "partner.students")}: {stat.students}
                  </span>
                  <span>
                    {t(locale, "partner.completion")}: {completion}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <p>{t(locale, "partner.anonymous")}</p>
    </div>
  );
}
