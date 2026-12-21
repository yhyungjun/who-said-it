import { mulberry32, shuffle } from "./rng";
import type { Level, Pool, PoolQuestion, QuizItem } from "./types";

export const QUIZ_LENGTH = 10;
const MAX_SAME_MODEL = 3;
const OPTION_COUNT: Record<Level, number> = { easy: 2, normal: 3, hard: 6 };

export function buildQuiz(pool: Pool, seed: number, level: Level): QuizItem[] {
  const rand = mulberry32(seed);
  const usedCategories = new Set<string>();
  const modelUse = new Map<string, number>();
  const items: QuizItem[] = [];

  for (const q of shuffle(pool.questions, rand)) {
    if (items.length === QUIZ_LENGTH) break;
    if (usedCategories.has(q.category)) continue;
    const item = makeItem(q, level, rand, modelUse);
    if (!item) continue;
    usedCategories.add(q.category);
    modelUse.set(item.answerModelId, (modelUse.get(item.answerModelId) ?? 0) + 1);
    items.push(item);
  }

  if (items.length < QUIZ_LENGTH) {
    throw new Error(`pool too small: built ${items.length} of ${QUIZ_LENGTH} questions`);
  }
  return items;
}

function makeItem(
  q: PoolQuestion,
  level: Level,
  rand: () => number,
  modelUse: Map<string, number>,
): QuizItem | null {
  const candidates = shuffle(q.answers, rand).filter(
    (a) => (modelUse.get(a.modelId) ?? 0) < MAX_SAME_MODEL,
  );
  if (candidates.length === 0 || q.answers.length < 2) return null;
  // prefer the least used model so answers spread across the six AIs
  const answer = [...candidates].sort(
    (a, b) => (modelUse.get(a.modelId) ?? 0) - (modelUse.get(b.modelId) ?? 0),
  )[0];

  const others = shuffle(
    q.answers.filter((a) => a.modelId !== answer.modelId).map((a) => a.modelId),
    rand,
  );
  const options = shuffle(
    [answer.modelId, ...others.slice(0, OPTION_COUNT[level] - 1)],
    rand,
  );

  return {
    slug: q.slug,
    question: q.text,
    category: q.category,
    answerModelId: answer.modelId,
    passage: level === "hard" ? answer.plain : answer.excerpt,
    options,
    tops: q.answers.map((a) => ({ modelId: a.modelId, top1: a.top1 })),
    citeCount: answer.citeCount,
  };
}
