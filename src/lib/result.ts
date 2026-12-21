import { buildQuiz, QUIZ_LENGTH } from "./quiz";
import { gradeFor, tallyByModel, type Grade, type ModelTally } from "./score";
import { parseResultParams, type ResultParams } from "./share";
import { LATEST_WEEK, getPool, modelNames } from "./site";

export type ResultRow = {
  question: string;
  slug: string;
  hit: boolean;
  answer: string; // display name of the AI that wrote it
  picked: string | null; // what the player chose, when known and wrong
};

export type Confusion = { answer: string; picked: string; count: number };

export type ResultView = {
  params: ResultParams;
  score: number;
  grade: Grade;
  tally: ModelTally[];
  names: Record<string, string>;
  rows: ResultRow[];
  confusion: Confusion | null;
};

const MIN_CONFUSION = 2;

export function loadResult(raw: Record<string, string | string[] | undefined>): ResultView | null {
  const params = parseResultParams(raw, LATEST_WEEK, QUIZ_LENGTH);
  if (!params) return null;
  const pool = getPool(params.week);
  if (!pool) return null;
  const items = buildQuiz(pool, params.seed, params.level);
  const names = modelNames(pool);
  const nameOf = (id: string) => names[id] ?? id;
  const pickedId = (i: number) => (params.picks ? pool.models[params.picks[i]]?.id ?? null : null);

  const rows = items.map((item, i) => {
    const picked = pickedId(i);
    return {
      question: item.question,
      slug: item.slug,
      hit: params.hits[i],
      answer: nameOf(item.answerModelId),
      picked: !params.hits[i] && picked ? nameOf(picked) : null,
    };
  });

  const score = params.hits.filter(Boolean).length;
  return {
    params,
    score,
    grade: gradeFor(score),
    tally: tallyByModel(items, params.hits),
    names,
    rows,
    confusion: topConfusion(rows),
  };
}

export function topConfusion(rows: ResultRow[]): Confusion | null {
  const counts = new Map<string, Confusion>();
  for (const r of rows) {
    if (!r.picked) continue;
    const key = `${r.answer}\u0000${r.picked}`;
    const prev = counts.get(key);
    counts.set(key, { answer: r.answer, picked: r.picked, count: (prev?.count ?? 0) + 1 });
  }
  const top = [...counts.values()].sort((a, b) => b.count - a.count)[0];
  return top && top.count >= MIN_CONFUSION ? top : null;
}

export function bestAndWorst(view: ResultView): { best: string | null; worst: string | null } {
  const rated = view.tally.filter((t) => t.asked > 0);
  if (rated.length === 0) return { best: null, worst: null };
  const best = rated[0];
  const worst = rated[rated.length - 1];
  return {
    best: best.correct > 0 ? view.names[best.modelId] ?? best.modelId : null,
    worst: worst.correct < worst.asked && worst !== best ? view.names[worst.modelId] ?? worst.modelId : null,
  };
}
