import type { QuizItem } from "./types";

export type Grade = { min: number; title: string; emoji: string; line: string };

export const GRADES: Grade[] = [
  { min: 10, title: "AI 그 자체", emoji: "🤖", line: "혹시 당신도 AI인가요?" },
  { min: 7, title: "AI 감별사", emoji: "🕵️", line: "말투만 보고도 누군지 압니다" },
  { min: 4, title: "AI 눈치꾼", emoji: "🐱", line: "느낌은 오는데 확신은 없는 단계" },
  { min: 0, title: "AI 문외한", emoji: "🐣", line: "다 비슷해 보였다면 정상입니다" },
];

export function gradeFor(score: number): Grade {
  return GRADES.find((g) => score >= g.min) ?? GRADES[GRADES.length - 1];
}

export type ModelTally = { modelId: string; asked: number; correct: number };

export function tallyByModel(items: QuizItem[], hits: boolean[]): ModelTally[] {
  const map = new Map<string, ModelTally>();
  items.forEach((item, i) => {
    const t = map.get(item.answerModelId) ?? { modelId: item.answerModelId, asked: 0, correct: 0 };
    map.set(item.answerModelId, { ...t, asked: t.asked + 1, correct: t.correct + (hits[i] ? 1 : 0) });
  });
  return [...map.values()].sort((a, b) => b.correct / b.asked - a.correct / a.asked || b.asked - a.asked);
}
