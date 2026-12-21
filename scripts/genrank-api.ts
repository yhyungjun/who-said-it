// Thin client for the GenRank.com read API v2. The key stays in this script (env), never in the app.
const BASE = "https://www.genrank.com/api/v2";
const MIN_GAP_MS = 2100; // 30 requests a minute
const RETRY_WAIT_MS = 30_000;
const MAX_RETRIES = 3;

let last = 0;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function apiKey(): string {
  const key = process.env.GENRANK_API_KEY;
  if (!key || !key.startsWith("grk_")) {
    throw new Error("GENRANK_API_KEY is missing or malformed (expected grk_...). Put it in .env.local");
  }
  return key;
}

export async function get<T>(path: string, query: Record<string, string> = {}): Promise<T> {
  const url = `${BASE}${path}?${new URLSearchParams({ language: "ko", ...query })}`;
  for (let attempt = 0; ; attempt++) {
    const wait = last + MIN_GAP_MS - Date.now();
    if (wait > 0) await sleep(wait);
    last = Date.now();
    const res = await fetch(url, { headers: { Authorization: `Bearer ${apiKey()}` } });
    if (res.ok) return (await res.json()) as T;
    const body = await res.text();
    const retryable = res.status === 429 || res.status === 503;
    if (!retryable || attempt >= MAX_RETRIES) {
      throw new Error(`GET ${path} failed: ${res.status} ${body.slice(0, 200)}`);
    }
    console.warn(`  ${res.status} on ${path}, waiting ${RETRY_WAIT_MS / 1000}s (retry ${attempt + 1})`);
    await sleep(RETRY_WAIT_MS);
  }
}

// Response shapes (only the fields we use), from /api/v2/docs.md
export type CategoriesResponse = {
  categories: {
    key: string;
    name_ko: string;
    level: number;
    geo_mode: string | null;
    parent_key: string | null;
    questions: number;
    brands: number;
  }[];
};
export type QuestionsResponse = {
  questions: { slug: string; text: string; status: "active" | "retired"; region_id: string | null }[];
};
export type ResultsResponse = {
  question: { slug: string; text: string; categories: string[] };
  week_start: string;
  models: { model_id: string; name: string; weight: number }[];
  responses: {
    model_id: string;
    status: "ok" | "empty" | "failed";
    response_text: string | null;
    entities: { name: string; rank: number }[];
    citations: { url: string; domain: string }[];
  }[];
};
export type RunsResponse = {
  runs: { week_start: string; status: "running" | "completed" | "failed"; scope: string }[];
};
