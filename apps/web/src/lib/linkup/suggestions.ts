import type { Axis } from "@waypoint/shared";

export type Peer = {
  userId: string;
  displayName: string;
  campus: string;
  grade: string;
  lookingFor: string;
  project: string;
  interests: string[];
  strengths: string[];
  themes: string[];
  shape: Record<Axis, number>;
};

export type LinkupMe = Pick<Peer, "themes" | "interests" | "shape">;

export function rankSuggestions(
  me: LinkupMe,
  peers: Peer[],
  kind: "similar" | "complementary",
): Peer[] {
  void me;
  void peers;
  void kind;
  throw new Error("not implemented");
}
