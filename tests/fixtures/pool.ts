import type { Pool } from "@/lib/types";

export const MODEL_IDS = ["m-a", "m-b", "m-c", "m-d", "m-e", "m-f"];

export function makePool(categories = 12, perCategory = 2): Pool {
  const questions = [];
  for (let c = 0; c < categories; c++) {
    for (let q = 0; q < perCategory; q++) {
      questions.push({
        slug: `q-${c}-${q}`,
        text: `질문 ${c}-${q}`,
        category: `cat-${c}`,
        answers: MODEL_IDS.map((modelId) => ({
          modelId,
          excerpt: `${modelId}의 답 **굵게**`,
          plain: `${modelId}의 답 굵게`,
          top1: `브랜드-${modelId}`,
          citeCount: 2,
        })),
      });
    }
  }
  return { week: "2026-12-20", models: MODEL_IDS.map((id) => ({ id, name: id.toUpperCase() })), questions };
}
