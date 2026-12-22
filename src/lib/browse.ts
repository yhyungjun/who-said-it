// Data for the public pages: one per question (/q/<slug>) and one per AI (/ai/<key>).
import { buildProfiles } from "./match";
import type { Pool, PoolQuestion } from "./types";

const SNIPPET_CHARS = 120;

const AI_KEYS: Record<string, string> = {
  ChatGPT: "chatgpt",
  Claude: "claude",
  Gemini: "gemini",
  "구글 AI 개요": "google-ai-overview",
  "네이버 AI탭": "naver-ai-tab",
  "네이버 AI 브리핑": "naver-ai-briefing",
};

export type AiPage = {
  key: string;
  id: string;
  name: string;
  answered: number;
  cites: number; // mean citations per answer
  listPercent: number; // share of answers written as a list
  sameTop: number; // questions where another AI ranked the same brand first
  compared: number; // questions where this AI and at least one other named a first
  picks: { slug: string; text: string; top1: string }[];
};

export const aiKey = (name: string): string => AI_KEYS[name] ?? encodeURIComponent(name.toLowerCase());

export const questionPath = (slug: string) => `/q/${encodeURIComponent(slug)}`;
export const aiPath = (name: string) => `/ai/${aiKey(name)}`;

export const findQuestion = (pool: Pool, slug: string): PoolQuestion | null => pool.questions.find((q) => q.slug === slug) ?? null;

// Only the opening of an answer: the full text stays on GenRank.com.
export function snippet(plain: string): string {
  const text = plain.replace(/\s+/g, " ").trim();
  return text.length <= SNIPPET_CHARS ? text : `${text.slice(0, SNIPPET_CHARS).trimEnd()}…`;
}

// How many different brands the AIs ranked first for one question.
export function topSpread(q: PoolQuestion): { named: number; distinct: number } {
  const tops = q.answers.flatMap((a) => (a.top1 ? [a.top1] : []));
  return { named: tops.length, distinct: new Set(tops).size };
}

export function buildAiPage(pool: Pool, key: string): AiPage | null {
  const model = pool.models.find((m) => aiKey(m.name) === key);
  if (!model) return null;
  const profile = buildProfiles(pool)[model.id];
  const rows = pool.questions.flatMap((q) => {
    const mine = q.answers.find((a) => a.modelId === model.id);
    if (!mine) return [];
    const others = q.answers.flatMap((a) => (a.modelId !== model.id && a.top1 ? [a.top1] : []));
    return [{ slug: q.slug, text: q.text, top1: mine.top1, others }];
  });
  const compared = rows.filter((r) => r.top1 && r.others.length > 0);
  return {
    key,
    id: model.id,
    name: model.name,
    answered: rows.length,
    cites: Math.round(profile.cites * 10) / 10,
    listPercent: Math.round(profile.listRate * 100),
    sameTop: compared.filter((r) => r.others.includes(r.top1!)).length,
    compared: compared.length,
    picks: rows.flatMap((r) => (r.top1 ? [{ slug: r.slug, text: r.text, top1: r.top1 }] : [])),
  };
}

// Evenly spaced questions, each from a different category.
export function sampleQuestions(pool: Pool, count: number): PoolQuestion[] {
  const firsts = [...new Map(pool.questions.map((q) => [q.category, q] as const).reverse()).values()].reverse();
  const step = Math.max(1, Math.floor(firsts.length / count));
  return firsts.filter((_, i) => i % step === 0).slice(0, count);
}

export function groupByCategory(pool: Pool): { category: string; questions: PoolQuestion[] }[] {
  const categories = [...new Set(pool.questions.map((q) => q.category))].sort((a, b) => a.localeCompare(b, "ko"));
  return categories.map((category) => ({ category, questions: pool.questions.filter((q) => q.category === category) }));
}
