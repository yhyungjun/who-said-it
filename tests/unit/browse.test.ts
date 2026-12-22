import { describe, expect, test } from "vitest";
import { WEEKS, LATEST_WEEK } from "@/data/weeks";
import { aiKey, buildAiPage, findQuestion, groupByCategory, sampleQuestions, snippet, topSpread } from "@/lib/browse";
import { makePool } from "../fixtures/pool";

const pool = makePool();
const live = WEEKS[LATEST_WEEK];

describe("question pages", () => {
  test("finds a question by slug and returns null for an unknown one", () => {
    expect(findQuestion(pool, "q-1-0")?.text).toBe("질문 1-0");
    expect(findQuestion(pool, "nope")).toBeNull();
  });

  test("shows only the opening of a long answer", () => {
    expect(snippet("짧은 답")).toBe("짧은 답");
    const cut = snippet("가".repeat(500));
    expect(cut.length).toBeLessThanOrEqual(121);
    expect(cut.endsWith("…")).toBe(true);
  });

  test("counts how many different first picks there are, ignoring answers without one", () => {
    const q = pool.questions[0];
    const answers = q.answers.map((a, i) => ({ ...a, top1: i === 0 ? null : i < 4 ? "같은 곳" : "다른 곳" }));
    expect(topSpread({ ...q, answers })).toEqual({ named: 5, distinct: 2 });
  });

  test("groups every question under its category once", () => {
    const groups = groupByCategory(pool);
    expect(groups).toHaveLength(12);
    expect(groups.flatMap((g) => g.questions)).toHaveLength(pool.questions.length);
  });

  test("samples questions from different categories", () => {
    const picked = sampleQuestions(live, 5);
    expect(picked).toHaveLength(5);
    expect(new Set(picked.map((q) => q.category)).size).toBe(5);
  });
});

describe("AI pages", () => {
  test("returns null for an unknown AI", () => {
    expect(buildAiPage(pool, "nobody")).toBeNull();
  });

  test("counts questions where another AI had the same first pick", () => {
    const same = { ...pool, questions: pool.questions.map((q, i) => (i === 0 ? { ...q, answers: q.answers.map((a) => ({ ...a, top1: "한곳" })) } : q)) };
    const page = buildAiPage(same, aiKey("M-A"));
    expect(page).toMatchObject({ answered: 24, compared: 24, sameTop: 1, cites: 2, listPercent: 0 });
  });

  test("every AI in the live week has its own readable page", () => {
    const keys = live.models.map((m) => aiKey(m.name));
    expect(new Set(keys).size).toBe(6);
    keys.forEach((key) => {
      expect(key).toMatch(/^[a-z-]+$/);
      expect(buildAiPage(live, key)?.picks.length).toBeGreaterThan(0);
    });
  });
});
