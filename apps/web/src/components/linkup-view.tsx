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
}: {
  locale: "en" | "vi";
  me: LinkupMe;
  peers: Peer[];
  kind: "similar" | "complementary";
}) {
  const ranked = rankSuggestions(me, peers, kind);

  if (ranked.length === 0) {
    return <p>{t(locale, "linkup.noMatches")}</p>;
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
            <form>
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
}: {
  locale: "en" | "vi";
  tab: "received" | "sent";
  requests: LinkupRequest[];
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
              <button type="button">{t(locale, "linkup.accept")}</button>
              <button type="button">{t(locale, "linkup.decline")}</button>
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
}: {
  locale: "en" | "vi";
  profile: LinkupProfile;
}) {
  return (
    <form>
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
    </form>
  );
}

export function LinkUpView({ locale, tab, me, peers, requests, profile }: LinkUpViewProps) {
  return (
    <div>
      <h1>{t(locale, "nav.linkup")}</h1>
      <Tabs locale={locale} tab={tab} />

      {(tab === "similar" || tab === "complementary") && (
        <SuggestionList locale={locale} me={me} peers={peers} kind={tab} />
      )}

      {(tab === "received" || tab === "sent") && (
        <RequestsList locale={locale} tab={tab} requests={requests} />
      )}

      {tab === "profile" && <ProfileForm locale={locale} profile={profile} />}
    </div>
  );
}
