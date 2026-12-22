import { describe, expect, test } from "vitest";
import { buildMatch, buildProfiles, challengeQuery, compareWithFriend, friendMood, matchQuery, parseMatchParams, isListAnswer, MATCH_CHOICES, MATCH_ROUNDS, parseMatchResultParams, summarizeMatch } from "@/lib/match";
import realPool from "@/data/weeks/2026-12-20.json";
import type { Pool } from "@/lib/types";

const pool = realPool as Pool;

describe("buildMatch", () => {
  test("builds 8 rounds of 3 different AIs with unique categories", () => {
    const rounds = buildMatch(pool, 42);
    expect(rounds).toHaveLength(MATCH_ROUNDS);
    expect(new Set(rounds.map((r) => r.category)).size).toBe(MATCH_ROUNDS);
    for (const r of rounds) {
      expect(r.options).toHaveLength(MATCH_CHOICES);
      expect(new Set(r.options.map((o) => o.modelId)).size).toBe(MATCH_CHOICES);
    }
  });

  test("shows every AI equally often (4 times each)", () => {
    const shown = new Map<string, number>();
    buildMatch(pool, 7).forEach((r) => r.options.forEach((o) => shown.set(o.modelId, (shown.get(o.modelId) ?? 0) + 1)));
    expect([...shown.values()]).toEqual(Array(6).fill(4));
  });

  test("same seed gives the same rounds", () => {
    expect(buildMatch(pool, 99)).toEqual(buildMatch(pool, 99));
  });
});

describe("summarizeMatch", () => {
  test("the most picked AI is the match, the least picked is the worst", () => {
    const rounds = buildMatch(pool, 42);
    const target = rounds[0].options[0].modelId;
    const picks = rounds.map((r) => Math.max(0, r.options.findIndex((o) => o.modelId === target)));
    const s = summarizeMatch(rounds, picks);
    expect(s.best).toBe(target);
    expect(s.tiedBest).toEqual([]);
    expect(s.matches[0]).toMatchObject({ modelId: target, shown: 4, picked: 4 });
    expect(s.worst).not.toBeNull();
    expect(s.worst).not.toBe(target);
  });

  test("taste follows list/prose preference", () => {
    const rounds = buildMatch(pool, 42);
    const listPicks = rounds.map((r) => Math.max(0, r.options.findIndex((o) => o.isList)));
    const prosePicks = rounds.map((r) => Math.max(0, r.options.findIndex((o) => !o.isList)));
    expect(summarizeMatch(rounds, listPicks).prefersList).toBe(true);
    expect(summarizeMatch(rounds, prosePicks).prefersList).toBe(false);
  });
});

test("ties are broken toward the AI whose answers resemble my picks", () => {
  const rounds = buildMatch(pool, 4242);
  const picks = [0, 1, 2, 0, 1, 2, 1, 0];
  const s = summarizeMatch(rounds, picks, buildProfiles(pool));
  expect(typeof s.best).toBe("string");
  expect(s.matches[0].modelId).toBe(s.best);
  const top = s.matches[0].picked;
  expect(s.tiedBest.every((id) => s.matches.find((m) => m.modelId === id)!.picked === top)).toBe(true);
});

describe("isListAnswer", () => {
  test("counts bullet and numbered lines", () => {
    expect(isListAnswer("intro\n- a\n- b\n1. c")).toBe(true);
    expect(isListAnswer("문장으로만 된 답이에요.\n둘째 줄.")).toBe(false);
  });
});

describe("parseMatchResultParams", () => {
  test("accepts 8 picks of 0..2 and rejects the rest", () => {
    expect(parseMatchResultParams({ s: "5", p: "01201201" }, "2026-12-20")?.picks).toEqual([0, 1, 2, 0, 1, 2, 0, 1]);
    expect(parseMatchResultParams({ s: "5", p: "0120120" }, "2026-12-20")).toBeNull();
    expect(parseMatchResultParams({ s: "5", p: "01201203" }, "2026-12-20")).toBeNull();
    expect(parseMatchResultParams({ s: "0", p: "01201201" }, "2026-12-20")).toBeNull();
  });
});

describe("friendMood", () => {
  test("picks the band at and below each threshold", () => {
    expect([100, 88, 75, 63, 50, 25, 13, 0].map((p) => friendMood(p).emoji)).toEqual(["💞", "🥰", "🥰", "😊", "😊", "🤔", "🙈", "🙈"]);
  });
});

describe("friend comparison", () => {
  test("challenge link carries my picks as the friend's and parses back", () => {
    const parsed = parseMatchResultParams({ s: "5", p: "01201201" }, "2026-12-20")!;
    const q = challengeQuery(parsed);
    expect(q).toContain("f=01201201");
    const friendParams = parseMatchParams(Object.fromEntries(new URLSearchParams(q)), "2026-12-20");
    expect(friendParams?.friend).toEqual([0, 1, 2, 0, 1, 2, 0, 1]);
    expect(matchQuery({ week: "2026-12-20", seed: 5, friend: null })).not.toContain("f=");
  });

  test("bad friend picks are ignored, not fatal", () => {
    expect(parseMatchParams({ s: "5", f: "9" }, "2026-12-20")?.friend).toBeNull();
  });

  test("counts identical picks", () => {
    const rounds = buildMatch(pool, 42);
    const a = [0, 1, 2, 0, 1, 2, 0, 1];
    const b = [0, 1, 2, 0, 0, 0, 0, 0];
    const profiles = buildProfiles(pool);
    const c = compareWithFriend(a, b, summarizeMatch(rounds, a, profiles), summarizeMatch(rounds, b, profiles));
    expect(c.same).toBe(5);
    expect(c.percent).toBe(63);
  });
});
