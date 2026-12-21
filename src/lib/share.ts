import type { Level } from "./types";

const LEVELS: Level[] = ["easy", "normal", "hard"];
const MAX_SEED = 2 ** 31 - 1;

export type QuizParams = { week: string; seed: number; level: Level };
export type ResultParams = QuizParams & { hits: boolean[] };

type Raw = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function randomSeed(): number {
  return Math.floor(Math.random() * MAX_SEED) + 1;
}

export function parseQuizParams(raw: Raw, fallbackWeek: string): QuizParams | null {
  const seed = Number(first(raw.s));
  const level = first(raw.l) as Level;
  const week = first(raw.w) ?? fallbackWeek;
  if (!Number.isInteger(seed) || seed < 1 || seed > MAX_SEED) return null;
  if (!LEVELS.includes(level)) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(week)) return null;
  return { week, seed, level };
}

export function parseResultParams(raw: Raw, fallbackWeek: string, length: number): ResultParams | null {
  const quiz = parseQuizParams(raw, fallbackWeek);
  const r = first(raw.r);
  if (!quiz || !r || !new RegExp(`^[01]{${length}}$`).test(r)) return null;
  return { ...quiz, hits: [...r].map((c) => c === "1") };
}

export function quizQuery({ week, seed, level }: QuizParams): string {
  return new URLSearchParams({ w: week, s: String(seed), l: level }).toString();
}

export function resultQuery(p: ResultParams): string {
  return `${quizQuery(p)}&r=${p.hits.map((h) => (h ? "1" : "0")).join("")}`;
}
