import type { LinkupMe, Peer } from "../lib/linkup/suggestions";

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

export function LinkUpView(_props: LinkUpViewProps) {
  throw new Error("not implemented");
}
