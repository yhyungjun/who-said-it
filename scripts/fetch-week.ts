// Downloads one week of questions and AI answers into data/raw/<week>/ (not committed).
// Usage: GENRANK_API_KEY=grk_... npx tsx scripts/fetch-week.ts [--categories 50] [--per-category 3] [--skip-existing]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { get, type CategoriesResponse, type QuestionsResponse, type ResultsResponse, type RunsResponse } from "./genrank-api";

const args = process.argv.slice(2);
const opt = (name: string, def: number) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? Number(args[i + 1]) : def;
};
const CATEGORY_LIMIT = opt("categories", 50);
const PER_CATEGORY = opt("per-category", 3);
const MIN_BRANDS = 5;

async function cached<T>(file: string, load: () => Promise<T>): Promise<T> {
  if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8")) as T;
  const data = await load();
  writeFileSync(file, JSON.stringify(data));
  return data;
}

async function main() {
  const runs = await get<RunsResponse>("/runs");
  const latest = runs.runs.find((r) => r.scope === "national" && r.status === "completed");
  if (!latest) throw new Error("no completed national run yet");
  const week = latest.week_start;
  if (args.includes("--skip-existing") && existsSync(path.join("src/data/weeks", `${week}.json`))) {
    console.log(`week ${week} is already published, nothing to do`);
    return;
  }
  const dir = path.join("data/raw", week);
  mkdirSync(path.join(dir, "results"), { recursive: true });
  console.log(`week ${week} -> ${dir}`);

  const cats = await cached(path.join(dir, "categories.json"), () => get<CategoriesResponse>("/categories"));
  // leaf categories only (no children), national, with enough brands to make answers differ
  const parents = new Set(cats.categories.map((c) => c.parent_key).filter(Boolean));
  const picked = cats.categories
    .filter((c) => !parents.has(c.key) && c.geo_mode !== "city" && c.geo_mode !== "metro")
    .filter((c) => c.brands >= MIN_BRANDS && c.questions > 0)
    .sort((a, b) => b.brands - a.brands)
    .slice(0, CATEGORY_LIMIT);
  console.log(`categories: ${picked.length} of ${cats.categories.length}`);

  let done = 0;
  for (const cat of picked) {
    const qs = await cached(path.join(dir, `questions-${cat.key}.json`), () =>
      get<QuestionsResponse>(`/categories/${cat.key}/questions`, { limit: "20" }),
    );
    const active = qs.questions.filter((q) => q.status === "active" && !q.region_id).slice(0, PER_CATEGORY);
    for (const q of active) {
      const file = path.join(dir, "results", `${q.slug}.json`);
      await cached(file, async () => ({ category: cat.name_ko, ...(await get<ResultsResponse>(`/questions/${q.slug}/results`)) }));
      done++;
    }
    console.log(`  ${cat.name_ko}: ${active.length} questions (total ${done})`);
  }
  console.log(`done: ${done} questions`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
