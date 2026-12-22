import { LATEST_WEEK, WEEKS } from "@/data/weeks";
import type { Pool } from "./types";

export const SITE_NAME = "나랑 맞는 AI는?";
export const QUIZ_NAME = "누가 한 말일까?";
export const SITE_TAGLINE = "이름을 가린 AI 6곳의 실제 답변 중 마음에 드는 걸 고르면, 나랑 맞는 AI와 내 유형을 알려 드려요.";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export const GENRANK_HOME = "https://www.genrank.com/ko-kr";
export const SAMPLE_WEEK = "2000-01-02";

export const questionUrl = (slug: string) => `${GENRANK_HOME}/q/${encodeURIComponent(slug)}`;

export function getPool(week: string): Pool | null {
  return WEEKS[week] ?? null;
}

export { LATEST_WEEK };

export function modelNames(pool: Pool): Record<string, string> {
  return Object.fromEntries(pool.models.map((m) => [m.id, m.name]));
}
