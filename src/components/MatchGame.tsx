"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Passage } from "./Passage";
import { matchResultQuery, type MatchParams, type MatchRound } from "@/lib/match";

const LABELS = ["A", "B", "C"];
// by position only, so they say nothing about which AI wrote the answer
const ANIMALS = ["🐰", "🐻", "🐥"];
const ADVANCE_MS = 450;

export function MatchGame({ rounds, params }: { rounds: MatchRound[]; params: MatchParams }) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [picks, setPicks] = useState<number[]>([]);
  const [chosen, setChosen] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const round = rounds[index];

  function choose(k: number) {
    if (chosen !== null) return;
    setChosen(k);
    const next = [...picks, k];
    setPicks(next);
    window.setTimeout(() => {
      if (next.length === rounds.length) {
        router.replace(`/match/result?${matchResultQuery({ ...params, picks: next })}`);
        return;
      }
      setIndex((i) => i + 1);
      setChosen(null);
      setOpen(null);
      window.scrollTo({ top: 0 });
    }, ADVANCE_MS);
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-5 px-5 py-6">
      <div className="flex items-center gap-3">
        <span className="text-sm font-bold tabular-nums" aria-label="진행">
          {index + 1}/{rounds.length}
        </span>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-200">
          <div className="h-full bg-stone-900 transition-all" style={{ width: `${((index + (chosen !== null ? 1 : 0)) / rounds.length) * 100}%` }} />
        </div>
      </div>

      <section className="flex flex-col gap-2">
        <p className="text-xs font-semibold text-stone-500">{round.category} · 사람들이 AI에게 물은 질문</p>
        <h1 className="text-xl font-bold leading-snug">“{round.question}”</h1>
        {index === 0 && params.friend ? (
          <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-900" data-testid="friend-banner">
            친구가 보낸 질문이에요. 8번 다 고르면 친구와 AI 취향 궁합을 알려 드려요.
          </p>
        ) : (
          <p className="text-sm text-stone-600">AI 이름을 가린 답 3개예요. 앞부분만 읽고 골라도 돼요.</p>
        )}
      </section>

      <ol className="flex flex-col gap-3">
        {round.options.map((o, k) => {
          const isOpen = open === k;
          const state = chosen === null ? "idle" : chosen === k ? "chosen" : "rest";
          return (
            <li
              key={`${index}-${k}`}
              data-testid="match-option"
              className={`flex flex-col gap-2 rounded-2xl border-2 p-3 transition ${
                state === "chosen" ? "border-emerald-600 bg-emerald-50" : state === "rest" ? "border-stone-200 opacity-50" : "border-stone-200 bg-white"
              }`}
            >
              <p className="flex items-center gap-1.5 text-sm font-black">
                <span className="text-2xl" aria-hidden>
                  {ANIMALS[k]}
                </span>
                {LABELS[k]} 답
              </p>
              <div className={`relative overflow-hidden ${isOpen ? "" : "max-h-28"}`}>
                <Passage text={o.passage} plain={false} compact />
                {!isOpen && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white" />}
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setOpen(isOpen ? null : k)} className="rounded-xl border border-stone-300 px-3 py-2.5 text-sm text-stone-600">
                  {isOpen ? "접기" : "펼쳐 보기"}
                </button>
                <button
                  type="button"
                  disabled={chosen !== null}
                  onClick={() => choose(k)}
                  className="flex-1 rounded-xl bg-stone-900 py-2.5 text-base font-bold text-white disabled:bg-stone-400"
                >
                  {state === "chosen" ? (picks.length === rounds.length ? "결과 계산하는 중…" : "골랐어요 💚") : `${LABELS[k]} 답이 좋아요`}
                </button>
              </div>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
