import { t } from "@waypoint/shared";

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
  action?: (formData: FormData) => void | Promise<void>;
};

export function PartnerView({ locale, organisation, stats, action }: PartnerViewProps) {
  return (
    <div>
      <h1>{t(locale, "nav.partner")}</h1>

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
