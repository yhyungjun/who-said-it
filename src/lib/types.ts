export type Level = "easy" | "normal" | "hard";

export type PoolModel = { id: string; name: string };

export type PoolAnswer = {
  modelId: string;
  excerpt: string; // masked, cut to 300~500 chars
  plain: string; // excerpt with formatting removed (hard level)
  top1: string | null; // brand ranked 1 in this answer
  citeCount: number;
};

export type PoolQuestion = {
  slug: string;
  text: string;
  category: string;
  answers: PoolAnswer[];
};

export type Pool = {
  week: string; // Sunday (KST) that starts the GenRank week, YYYY-MM-DD
  models: PoolModel[];
  questions: PoolQuestion[];
};

export type QuizItem = {
  slug: string;
  question: string;
  category: string;
  answerModelId: string;
  passage: string;
  options: string[]; // model ids, shuffled, includes answerModelId
  tops: { modelId: string; top1: string | null }[];
  citeCount: number;
};
