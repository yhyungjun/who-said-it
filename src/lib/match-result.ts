import {
  buildMatch,
  buildProfiles,
  compareWithFriend,
  parseMatchResultParams,
  summarizeMatch,
  type FriendCompare,
  type MatchResultParams,
  type MatchRound,
  type MatchSummary,
} from "./match";
import { LATEST_WEEK, getPool, modelNames } from "./site";

export type FriendView = { summary: MatchSummary; compare: FriendCompare };
export type MatchView = {
  params: MatchResultParams;
  rounds: MatchRound[];
  summary: MatchSummary;
  friend: FriendView | null;
  names: Record<string, string>;
};

export function loadMatchResult(raw: Record<string, string | string[] | undefined>): MatchView | null {
  const params = parseMatchResultParams(raw, LATEST_WEEK);
  if (!params) return null;
  const pool = getPool(params.week);
  if (!pool) return null;
  const rounds = buildMatch(pool, params.seed);
  const profiles = buildProfiles(pool);
  const summary = summarizeMatch(rounds, params.picks, profiles);
  let friend: FriendView | null = null;
  if (params.friend) {
    const them = summarizeMatch(rounds, params.friend, profiles);
    friend = { summary: them, compare: compareWithFriend(params.picks, params.friend, summary, them) };
  }
  return { params, rounds, summary, friend, names: modelNames(pool) };
}

export const joinNames = (ids: string[], names: Record<string, string>) => ids.map((id) => names[id] ?? id).join(" · ");
