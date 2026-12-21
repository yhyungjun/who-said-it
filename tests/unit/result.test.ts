import { describe, expect, test } from "vitest";
import { topConfusion, type ResultRow } from "@/lib/result";

const row = (answer: string, picked: string | null, hit = false): ResultRow => ({ question: "q", slug: "s", hit, answer, picked });

describe("topConfusion", () => {
  test("finds the answer/pick pair mixed up most often", () => {
    const rows = [row("Gemini", "ChatGPT"), row("Gemini", "ChatGPT"), row("Claude", "Gemini"), row("Claude", null, true)];
    expect(topConfusion(rows)).toEqual({ answer: "Gemini", picked: "ChatGPT", count: 2 });
  });

  test("returns null when no pair repeats", () => {
    expect(topConfusion([row("Gemini", "ChatGPT"), row("Claude", "Gemini")])).toBeNull();
  });

  test("returns null without pick data", () => {
    expect(topConfusion([row("Gemini", null), row("Gemini", null)])).toBeNull();
  });
});
