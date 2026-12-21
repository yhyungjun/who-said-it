import { describe, expect, test } from "vitest";
import { gradeFor, tallyByModel } from "@/lib/score";
import { parseQuizParams, parseResultParams, quizQuery, resultQuery } from "@/lib/share";
import { buildQuiz } from "@/lib/quiz";
import { makePool } from "../fixtures/pool";

describe("gradeFor", () => {
  test.each([
    [0, "AI 문외한"],
    [3, "AI 문외한"],
    [4, "AI 눈치꾼"],
    [7, "AI 감별사"],
    [10, "AI 그 자체"],
  ])("score %i is %s", (score, title) => {
    expect(gradeFor(score).title).toBe(title);
  });
});

describe("tallyByModel", () => {
  test("counts asked and correct per answer model", () => {
    const quiz = buildQuiz(makePool(), 5, "normal");
    const hits = quiz.map((_, i) => i % 2 === 0);
    const tally = tallyByModel(quiz, hits);
    expect(tally.reduce((n, t) => n + t.asked, 0)).toBe(10);
    expect(tally.reduce((n, t) => n + t.correct, 0)).toBe(5);
  });
});

describe("share params", () => {
  test("quiz query round trips", () => {
    const p = { week: "2026-12-20", seed: 123, level: "hard" as const };
    const raw = Object.fromEntries(new URLSearchParams(quizQuery(p)));
    expect(parseQuizParams(raw, "2000-01-01")).toEqual(p);
  });

  test("result query round trips", () => {
    const p = { week: "2026-12-20", seed: 5, level: "easy" as const, hits: [true, false, true, true, false, false, true, true, true, false], picks: [0, 1, 2, 3, 4, 5, 0, 1, 2, 3] };
    const raw = Object.fromEntries(new URLSearchParams(resultQuery(p)));
    expect(parseResultParams(raw, "2000-01-01", 10)).toEqual(p);
  });

  test("result without picks still parses (older links)", () => {
    const parsed = parseResultParams({ s: "5", l: "easy", r: "1111100000" }, "2026-12-20", 10);
    expect(parsed?.picks).toBeNull();
    expect(parseResultParams({ s: "5", l: "easy", r: "1111100000", p: "12" }, "2026-12-20", 10)?.picks).toBeNull();
  });

  test("rejects bad input", () => {
    expect(parseQuizParams({ s: "abc", l: "easy" }, "2026-12-20")).toBeNull();
    expect(parseQuizParams({ s: "5", l: "insane" }, "2026-12-20")).toBeNull();
    expect(parseQuizParams({ s: "5", l: "easy", w: "../etc" }, "2026-12-20")).toBeNull();
    expect(parseResultParams({ s: "5", l: "easy", r: "10" }, "2026-12-20", 10)).toBeNull();
  });

  test("uses fallback week when missing", () => {
    expect(parseQuizParams({ s: "5", l: "easy" }, "2026-12-20")?.week).toBe("2026-12-20");
  });
});
