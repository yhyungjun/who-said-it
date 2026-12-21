import { buildQuiz, QUIZ_LENGTH } from "./quiz";
import { gradeFor, tallyByModel, type Grade, type ModelTally } from "./score";
import { parseResultParams, type ResultParams } from "./share";
import { LATEST_WEEK, getPool, modelNames } from "./site";

export type ResultView = {
  params: ResultParams;
  score: number;
  grade: Grade;
  tally: ModelTally[];
  names: Record<string, string>;
};

export function loadResult(raw: Record<string, string | string[] | undefined>): ResultView | null {
  const params = parseResultParams(raw, LATEST_WEEK, QUIZ_LENGTH);
  if (!params) return null;
  const pool = getPool(params.week);
  if (!pool) return null;
  const items = buildQuiz(pool, params.seed, params.level);
  const score = params.hits.filter(Boolean).length;
  return { params, score, grade: gradeFor(score), tally: tallyByModel(items, params.hits), names: modelNames(pool) };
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
