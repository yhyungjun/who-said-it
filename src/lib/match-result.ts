import { buildMatch, buildProfiles, parseMatchResultParams, summarizeMatch, type MatchResultParams, type MatchRound, type MatchSummary } from "./match";
import { LATEST_WEEK, getPool, modelNames } from "./site";

export type MatchView = { params: MatchResultParams; rounds: MatchRound[]; summary: MatchSummary; names: Record<string, string> };

export function loadMatchResult(raw: Record<string, string | string[] | undefined>): MatchView | null {
  const params = parseMatchResultParams(raw, LATEST_WEEK);
  if (!params) return null;
  const pool = getPool(params.week);
  if (!pool) return null;
  const rounds = buildMatch(pool, params.seed);
  return { params, rounds, summary: summarizeMatch(rounds, params.picks, buildProfiles(pool)), names: modelNames(pool) };
}

export const joinNames = (ids: string[], names: Record<string, string>) => ids.map((id) => names[id] ?? id).join(" · ");
