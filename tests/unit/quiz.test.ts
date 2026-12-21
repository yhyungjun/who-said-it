import { describe, expect, test } from "vitest";
import { buildQuiz, QUIZ_LENGTH } from "@/lib/quiz";
import { makePool } from "../fixtures/pool";

describe("buildQuiz", () => {
  test("same seed gives the same quiz", () => {
    const pool = makePool();
    expect(buildQuiz(pool, 42, "normal")).toEqual(buildQuiz(pool, 42, "normal"));
  });

  test("different seeds give different quizzes", () => {
    const pool = makePool();
    const a = buildQuiz(pool, 1, "normal").map((i) => i.slug);
    const b = buildQuiz(pool, 2, "normal").map((i) => i.slug);
    expect(a).not.toEqual(b);
  });

  test("builds 10 items with no repeated category", () => {
    const quiz = buildQuiz(makePool(), 7, "easy");
    expect(quiz).toHaveLength(QUIZ_LENGTH);
    expect(new Set(quiz.map((i) => i.category)).size).toBe(QUIZ_LENGTH);
  });

  test.each([
    ["easy", 2],
    ["normal", 3],
    ["hard", 6],
  ] as const)("%s level has %i options including the answer", (level, count) => {
    for (const item of buildQuiz(makePool(), 9, level)) {
      expect(item.options).toHaveLength(count);
      expect(item.options).toContain(item.answerModelId);
      expect(new Set(item.options).size).toBe(count);
    }
  });

  test("one model is the answer at most 3 times", () => {
    for (let seed = 1; seed <= 30; seed++) {
      const counts = new Map<string, number>();
      for (const item of buildQuiz(makePool(), seed, "normal")) {
        counts.set(item.answerModelId, (counts.get(item.answerModelId) ?? 0) + 1);
      }
      expect(Math.max(...counts.values())).toBeLessThanOrEqual(3);
    }
  });

  test("hard level uses the plain passage", () => {
    const item = buildQuiz(makePool(), 3, "hard")[0];
    expect(item.passage).not.toContain("**");
  });

  test("throws when the pool has fewer than 10 categories", () => {
    expect(() => buildQuiz(makePool(5, 4), 1, "easy")).toThrow(/pool too small/);
  });
});
