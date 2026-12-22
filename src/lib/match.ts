// "나랑 맞는 AI 찾기": pick the answer you like best, 8 times, among 3 anonymous AI answers.
import { mulberry32, shuffle } from "./rng";
import type { Pool, PoolAnswer, PoolQuestion } from "./types";

export const MATCH_ROUNDS = 8;
export const MATCH_CHOICES = 3;
const LIST_LINES_MIN = 3;
const MAX_SEED = 2 ** 31 - 1;

export type MatchOption = { modelId: string; passage: string; isList: boolean; cites: number };
export type MatchRound = { slug: string; question: string; category: string; options: MatchOption[] };
// friend: the picks of whoever sent the link, so the two results can be compared
export type MatchParams = { week: string; seed: number; friend: number[] | null };
export type MatchResultParams = MatchParams & { picks: number[] };

export type Taste = { key: string; title: string; emoji: string; line: string; goodWith: string; badWith: string };
export type ModelMatch = { modelId: string; shown: number; picked: number };
export type MatchSummary = {
  matches: ModelMatch[]; // sorted, most picked first
  best: string; // the match: most picked, ties broken by taste distance
  tiedBest: string[]; // other models picked as often as best
  worst: string | null; // least picked, ties broken the other way; null when all equal
  taste: Taste;
  prefersList: boolean;
  prefersCites: boolean;
};

const TASTES: Record<string, Taste> = {
  "list-cites": {
    key: "list-cites", title: "꼼꼼한 비교 분석가", emoji: "🦉",
    line: "목록으로 나눠 정리하고 출처를 많이 단 답을 골랐어요. 결정 전에 근거부터 확인하는 타입이에요.",
    goodWith: "prose-cites", badWith: "prose-few",
  },
  "list-few": {
    key: "list-few", title: "한눈에 정리파", emoji: "🐿️",
    line: "출처보다 목록으로 깔끔하게 정리된 답을 골랐어요. 핵심만 빠르게 보고 싶은 타입이에요.",
    goodWith: "prose-few", badWith: "prose-cites",
  },
  "prose-cites": {
    key: "prose-cites", title: "근거 있는 이야기꾼", emoji: "🦊",
    line: "문장으로 풀어 쓰면서 출처를 충분히 단 답을 골랐어요. 맥락과 근거를 같이 보는 타입이에요.",
    goodWith: "list-cites", badWith: "list-few",
  },
  "prose-few": {
    key: "prose-few", title: "대화형 상담파", emoji: "🐶",
    line: "목록보다 말하듯 풀어 쓴 답을 골랐어요. 친구에게 묻듯 설명을 듣고 싶은 타입이에요.",
    goodWith: "list-few", badWith: "list-cites",
  },
};

export const tasteOf = (key: string): Taste => TASTES[key];


export function isListAnswer(markdown: string): boolean {
  const lines = markdown.split("\n").filter((l) => /^\s*([-*]|\d+\.)\s+/.test(l));
  return lines.length >= LIST_LINES_MIN;
}

function toOption(a: PoolAnswer): MatchOption {
  return { modelId: a.modelId, passage: a.excerpt, isList: isListAnswer(a.excerpt), cites: Number(a.citeCount) || 0 };
}

export function buildMatch(pool: Pool, seed: number): MatchRound[] {
  const rand = mulberry32(seed);
  const questions = shuffle(pool.questions, rand);
  const usedCategories = new Set<string>();
  const usedSlugs = new Set<string>();
  const use = new Map(pool.models.map((m) => [m.id, 0]));
  const rounds: MatchRound[] = [];

  for (let r = 0; r < MATCH_ROUNDS; r++) {
    // least-shown models first, so each AI appears about equally often
    const targets = shuffle(pool.models, rand)
      .map((m) => m.id)
      .sort((a, b) => (use.get(a) ?? 0) - (use.get(b) ?? 0))
      .slice(0, MATCH_CHOICES);
    const q = questions.find((x) => !usedSlugs.has(x.slug) && !usedCategories.has(x.category) && hasAll(x, targets));
    if (!q) throw new Error(`pool too small: built ${rounds.length} of ${MATCH_ROUNDS} rounds`);
    usedSlugs.add(q.slug);
    usedCategories.add(q.category);
    targets.forEach((id) => use.set(id, (use.get(id) ?? 0) + 1));
    const options = shuffle(
      targets.map((id) => toOption(q.answers.find((a) => a.modelId === id)!)),
      rand,
    );
    rounds.push({ slug: q.slug, question: q.text, category: q.category, options });
  }
  return rounds;
}

function hasAll(q: PoolQuestion, ids: string[]): boolean {
  return ids.every((id) => q.answers.some((a) => a.modelId === id));
}

const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / Math.max(1, xs.length);

export type ModelProfile = { listRate: number; cites: number };

// how each AI answers on average this week: share of list-style answers and mean citations
export function buildProfiles(pool: Pool): Record<string, ModelProfile> {
  const out: Record<string, ModelProfile> = {};
  for (const m of pool.models) {
    const answers = pool.questions.flatMap((q) => q.answers.filter((a) => a.modelId === m.id)).map(toOption);
    out[m.id] = { listRate: mean(answers.map((o) => (o.isList ? 1 : 0))), cites: mean(answers.map((o) => o.cites)) };
  }
  return out;
}

export function summarizeMatch(rounds: MatchRound[], picks: number[], profiles: Record<string, ModelProfile> = {}): MatchSummary {
  const counts = new Map<string, ModelMatch>();
  rounds.forEach((round, i) =>
    round.options.forEach((o, k) => {
      const prev = counts.get(o.modelId) ?? { modelId: o.modelId, shown: 0, picked: 0 };
      counts.set(o.modelId, { ...prev, shown: prev.shown + 1, picked: prev.picked + (picks[i] === k ? 1 : 0) });
    }),
  );
  const matches = [...counts.values()].sort((a, b) => b.picked - a.picked || a.shown - b.shown);
  const top = matches[0].picked;
  const bottom = matches[matches.length - 1].picked;

  const shown = rounds.flatMap((r) => r.options);
  const chosen = rounds.map((r, i) => r.options[picks[i]]);
  // compare what you picked with what you were shown, so the type reflects a preference
  const prefersList = mean(chosen.map((o) => (o.isList ? 1 : 0))) >= mean(shown.map((o) => (o.isList ? 1 : 0)));
  const prefersCites = mean(chosen.map((o) => o.cites)) >= mean(shown.map((o) => o.cites));
  const taste = TASTES[`${prefersList ? "list" : "prose"}-${prefersCites ? "cites" : "few"}`];

  const me = { listRate: mean(chosen.map((o) => (o.isList ? 1 : 0))), cites: mean(chosen.map((o) => o.cites)) };
  const maxCites = Math.max(1, ...Object.values(profiles).map((p) => p.cites), me.cites);
  const distance = (id: string) => {
    const p = profiles[id];
    if (!p) return 0;
    return Math.hypot(p.listRate - me.listRate, (p.cites - me.cites) / maxCites);
  };
  const byDistance = (ids: string[]) => [...ids].sort((a, b) => distance(a) - distance(b));
  const topIds = byDistance(matches.filter((m) => m.picked === top).map((m) => m.modelId));
  const bottomIds = byDistance(matches.filter((m) => m.picked === bottom).map((m) => m.modelId));

  return {
    matches: [topIds[0], ...matches.map((m) => m.modelId).filter((id) => id !== topIds[0])].map((id) => counts.get(id)!),
    best: topIds[0],
    tiedBest: topIds.slice(1),
    worst: top === bottom ? null : bottomIds[bottomIds.length - 1],
    taste,
    prefersList,
    prefersCites,
  };
}

type Raw = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const PICKS_RE = new RegExp(`^[0-${MATCH_CHOICES - 1}]{${MATCH_ROUNDS}}$`);
const parsePicks = (v: string | undefined) => (v && PICKS_RE.test(v) ? [...v].map(Number) : null);

export function parseMatchParams(raw: Raw, fallbackWeek: string): MatchParams | null {
  const seed = Number(first(raw.s));
  const week = first(raw.w) ?? fallbackWeek;
  if (!Number.isInteger(seed) || seed < 1 || seed > MAX_SEED) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(week)) return null;
  return { week, seed, friend: parsePicks(first(raw.f)) };
}

export function parseMatchResultParams(raw: Raw, fallbackWeek: string): MatchResultParams | null {
  const base = parseMatchParams(raw, fallbackWeek);
  const picks = parsePicks(first(raw.p));
  if (!base || !picks) return null;
  return { ...base, picks };
}

export function matchQuery({ week, seed, friend }: MatchParams): string {
  const q = new URLSearchParams({ w: week, s: String(seed) });
  if (friend) q.set("f", friend.join(""));
  return q.toString();
}

export const matchResultQuery = (p: MatchResultParams) => `${matchQuery(p)}&p=${p.picks.join("")}`;

// the link a player sends: same questions, carrying their own picks as the friend's
export const challengeQuery = (p: MatchResultParams) => matchQuery({ week: p.week, seed: p.seed, friend: p.picks });

const FRIEND_MOODS = [
  { min: 100, emoji: "💞", line: "완전 찰떡이에요!" },
  { min: 75, emoji: "🥰", line: "취향이 꽤 닮았어요" },
  { min: 50, emoji: "😊", line: "반은 통하는 사이예요" },
  { min: 25, emoji: "🤔", line: "서로 새로운 답을 알려 줄 사이예요" },
  { min: 0, emoji: "🙈", line: "취향이 정반대예요" },
];

export const friendMood = (percent: number) => FRIEND_MOODS.find((m) => percent >= m.min) ?? FRIEND_MOODS[FRIEND_MOODS.length - 1];

export type FriendCompare = { same: number; percent: number; sameAI: boolean; sameTaste: boolean };

export function compareWithFriend(mine: number[], friend: number[], me: MatchSummary, them: MatchSummary): FriendCompare {
  const same = mine.filter((k, i) => friend[i] === k).length;
  return { same, percent: Math.round((same / mine.length) * 100), sameAI: me.best === them.best, sameTaste: me.taste.key === them.taste.key };
}
