import { LATEST_WEEK, WEEKS } from "@/data/weeks";
import type { Pool } from "./types";

export const SITE_NAME = "누가 한 말일까?";
export const SITE_TAGLINE = "AI 6곳이 같은 질문에 답했습니다. 누가 한 말인지 맞혀 보세요.";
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
