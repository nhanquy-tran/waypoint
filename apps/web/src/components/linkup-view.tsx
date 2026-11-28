import { matchScores, t, type MessageKey } from "@waypoint/shared";
import { rankSuggestions, type LinkupMe, type Peer } from "../lib/linkup/suggestions";

export type LinkupTab = "similar" | "complementary" | "received" | "sent" | "profile";

export type LinkupRequest = {
  id: string;
  otherName: string;
  topic: string;
  message: string;
  status: "pending" | "accepted" | "declined";
  email?: string;
};

export type LinkupProfile = {
  lookingFor: string;
  project: string;
  interests: string[];
  strengths: string[];
  visible: boolean;
};

export type LinkUpViewProps = {
  locale: "en" | "vi";
  tab: LinkupTab;
  me: LinkupMe;
  peers: Peer[];
  requests: LinkupRequest[];
  profile: LinkupProfile;
  introAction?: (formData: FormData) => void | Promise<void>;
  answerAction?: (formData: FormData) => void | Promise<void>;
  profileAction?: (formData: FormData) => void | Promise<void>;
  error?: string | null;
};

const TABS: readonly LinkupTab[] = [
  "similar",
  "complementary",
  "received",
  "sent",
  "profile",
];

const TAB_LABELS: Record<LinkupTab, MessageKey> = {
  similar: "linkup.tab.similar",
  complementary: "linkup.tab.complementary",
  received: "linkup.tab.received",
  sent: "linkup.tab.sent",
  profile: "linkup.tab.profile",
};

const STATUS_LABELS: Record<LinkupRequest["status"], MessageKey> = {
  pending: "linkup.status.pending",
  accepted: "linkup.status.accepted",
  declined: "linkup.status.declined",
};

const ERROR_KEYS: Record<string, MessageKey> = {
  invalid: "linkup.error.invalid",
};

function Tabs({ locale, tab }: { locale: "en" | "vi"; tab: LinkupTab }) {
  return (
    <nav>
      {TABS.map((tabKey) => (
        <a
          key={tabKey}
          href={`?tab=${tabKey}`}
          aria-current={tab === tabKey ? "page" : undefined}
        >
          {t(locale, TAB_LABELS[tabKey])}
        </a>
      ))}
    </nav>
  );
}

function SuggestionList({
  locale,
  me,
  peers,
  kind,
  introAction,
  profileEmpty,
}: {
  locale: "en" | "vi";
  me: LinkupMe;
  peers: Peer[];
  kind: "similar" | "complementary";
  profileEmpty: boolean;
  introAction?: (formData: FormData) => void | Promise<void>;
}) {
  const ranked = rankSuggestions(me, peers, kind);

  if (ranked.length === 0) {
    return (
      <div className="empty">
        <p>{t(locale, "linkup.noMatches")}</p>
        {profileEmpty && (
          <p>
            <a href="/linkup?tab=profile">{t(locale, "linkup.emptyHint")}</a>
          </p>
        )}
      </div>
    );
  }

  return (
    <ul>
      {ranked.map((peer) => {
        const score = matchScores(me, peer)[kind];
        return (
          <li key={peer.userId}>
            <p>{peer.displayName}</p>
            <p>{peer.campus}</p>
            <p>{peer.grade}</p>
            <p>{peer.lookingFor}</p>
            <ul>
              {peer.interests.map((interest) => (
                <li key={interest}>{interest}</li>
              ))}
            </ul>
            <ul>
              {peer.strengths.map((strength) => (
                <li key={strength}>{strength}</li>
              ))}
            </ul>
            <p>
              {t(locale, "linkup.match")}: {score}
            </p>
            <form action={introAction}>
              <input type="hidden" name="recipient" value={peer.userId} />
              <input name="topic" maxLength={80} />
              <textarea name="message" maxLength={300} />
              <button type="submit">{t(locale, "linkup.requestIntro")}</button>
            </form>
          </li>
        );
      })}
    </ul>
  );
}

function RequestsList({
  locale,
  tab,
  requests,
  answerAction,
}: {
  locale: "en" | "vi";
  tab: "received" | "sent";
  requests: LinkupRequest[];
  answerAction?: (formData: FormData) => void | Promise<void>;
}) {
  if (requests.length === 0) {
    return <p>{t(locale, "linkup.noRequests")}</p>;
  }

  return (
    <ul>
      {requests.map((request) => (
        <li key={request.id}>
          <p>{request.otherName}</p>
          <p>{request.topic}</p>
          <p>{request.message}</p>
          <p>{t(locale, STATUS_LABELS[request.status])}</p>
          {request.status === "accepted" && request.email && <p>{request.email}</p>}
          {tab === "received" && request.status === "pending" && (
            <>
              <form action={answerAction}>
                <input type="hidden" name="id" value={request.id} />
                <input type="hidden" name="accept" value="true" />
                <button type="submit">{t(locale, "linkup.accept")}</button>
              </form>
              <form action={answerAction}>
                <input type="hidden" name="id" value={request.id} />
                <input type="hidden" name="accept" value="false" />
                <button type="submit">{t(locale, "linkup.decline")}</button>
              </form>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}

function ProfileForm({
  locale,
  profile,
  profileAction,
}: {
  locale: "en" | "vi";
  profile: LinkupProfile;
  profileAction?: (formData: FormData) => void | Promise<void>;
}) {
  return (
    <form action={profileAction}>
      <label>
        {t(locale, "linkup.lookingFor")}
        <input name="lookingFor" defaultValue={profile.lookingFor} />
      </label>
      <label>
        {t(locale, "linkup.project")}
        <input name="project" defaultValue={profile.project} />
      </label>
      <label>
        {t(locale, "linkup.interests")}
        <input name="interests" defaultValue={profile.interests.join(", ")} />
      </label>
      <label>
        {t(locale, "linkup.strengths")}
        <input name="strengths" defaultValue={profile.strengths.join(", ")} />
      </label>
      <label>
        <input type="checkbox" name="visible" defaultChecked={profile.visible} />
        {t(locale, "linkup.visible")}
      </label>
      <p>{t(locale, "linkup.privacy")}</p>
      <button type="submit">{t(locale, "linkup.save")}</button>
    </form>
  );
}

export function LinkUpView({
  locale,
  tab,
  me,
  peers,
  requests,
  profile,
  introAction,
  answerAction,
  profileAction,
  error,
}: LinkUpViewProps) {
  const errorKey = error ? (ERROR_KEYS[error] ?? "linkup.error.failed") : undefined;

  return (
    <div>
      <h1>{t(locale, "nav.linkup")}</h1>
      <Tabs locale={locale} tab={tab} />

      {errorKey ? <p role="alert">{t(locale, errorKey)}</p> : null}

      {(tab === "similar" || tab === "complementary") && (
        <SuggestionList
          locale={locale}
          me={me}
          peers={peers}
          kind={tab}
          introAction={introAction}
          profileEmpty={
            profile.lookingFor === "" && profile.project === "" && profile.interests.length === 0
          }
        />
      )}

      {(tab === "received" || tab === "sent") && (
        <RequestsList locale={locale} tab={tab} requests={requests} answerAction={answerAction} />
      )}

      {tab === "profile" && (
        <ProfileForm locale={locale} profile={profile} profileAction={profileAction} />
      )}
    </div>
  );
}
