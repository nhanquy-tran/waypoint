import { matchScores, type Axis } from "@waypoint/shared";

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
  return peers
    .map((peer) => ({ peer, score: matchScores(me, peer)[kind] }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => {
      if (a.score !== b.score) return b.score - a.score;
      if (a.peer.displayName !== b.peer.displayName) {
        return a.peer.displayName.localeCompare(b.peer.displayName);
      }
      return a.peer.userId.localeCompare(b.peer.userId);
    })
    .slice(0, 20)
    .map((entry) => entry.peer);
}
