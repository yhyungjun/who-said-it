"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { questionUrl } from "@/lib/site";
import { Passage } from "./Passage";
import { resultQuery, type QuizParams } from "@/lib/share";
import type { QuizItem } from "@/lib/types";

type Props = { items: QuizItem[]; names: Record<string, string>; params: QuizParams };

export function Game({ items, names, params }: Props) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [hits, setHits] = useState<boolean[]>([]);
  const [picks, setPicks] = useState<number[]>([]);
  const revealRef = useRef<HTMLElement>(null);

  // after a pick, bring the whole explanation (down to the next button) into view
  useEffect(() => {
    if (picked) revealRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [picked]);

  const item = items[index];
  const isLast = index === items.length - 1;
  const nameOf = (id: string) => names[id] ?? id;

  function pick(modelId: string) {
    if (picked) return;
    setPicked(modelId);
    setHits((h) => [...h, modelId === item.answerModelId]);
    setPicks((p) => [...p, Object.keys(names).indexOf(modelId)]);
  }

  function next() {
    if (isLast) {
      router.replace(`/result?${resultQuery({ ...params, hits, picks: picks.every((i) => i >= 0 && i <= 9) ? picks : null })}`);
      return;
    }
    setIndex((i) => i + 1);
    setPicked(null);
    window.scrollTo({ top: 0 });
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-5 px-5 py-6">
      <div className="flex items-center gap-3">
        <span className="text-sm font-bold tabular-nums" aria-label="진행">
          {index + 1}/{items.length}
        </span>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-200">
          <div className="h-full bg-stone-900 transition-all" style={{ width: `${((index + (picked ? 1 : 0)) / items.length) * 100}%` }} />
        </div>
        <span className="text-sm tabular-nums text-stone-500">맞힘 {hits.filter(Boolean).length}</span>
      </div>

      <section className="flex flex-col gap-2">
        <p className="text-xs font-semibold text-stone-500">{item.category} · 사람들이 AI에게 물은 질문</p>
        <h1 className="text-xl font-bold leading-snug">“{item.question}”</h1>
      </section>

      <Passage text={item.passage} plain={params.level === "hard"} />

      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold text-stone-500">이 답은 누가 했을까요?</h2>
        <div className={`grid gap-2 ${item.options.length > 3 ? "grid-cols-2" : "grid-cols-1"}`}>
          {item.options.map((id) => {
            const isAnswer = id === item.answerModelId;
            const state = !picked ? "idle" : isAnswer ? "answer" : id === picked ? "wrong" : "rest";
            const style = {
              idle: "border-stone-300 bg-white hover:border-stone-900",
              answer: "border-emerald-600 bg-emerald-50 text-emerald-900",
              wrong: "border-rose-500 bg-rose-50 text-rose-900",
              rest: "border-stone-200 bg-white text-stone-400",
            }[state];
            return (
              <button
                key={id}
                type="button"
                disabled={!!picked}
                onClick={() => pick(id)}
                className={`rounded-xl border-2 px-4 py-3 text-base font-bold transition ${style}`}
              >
                {nameOf(id)}
                {state === "answer" && " ✓"}
              </button>
            );
          })}
        </div>
      </section>

      {picked && (
        <section
          ref={revealRef}
          data-testid="reveal"
          className="flex scroll-mb-4 flex-col gap-2.5 rounded-2xl bg-stone-900 p-4 text-stone-50"
          aria-live="polite"
        >
          <p className="text-base font-bold">
            {picked === item.answerModelId ? "정답!" : "아쉬워요."} {nameOf(item.answerModelId)}의 답이었어요.
            <span className="ml-1.5 text-xs font-normal text-stone-400">출처 {item.citeCount}곳 인용</span>
          </p>
          <div>
            <p className="mb-1 text-xs font-semibold text-stone-400">같은 질문에 AI마다 1위로 꼽은 것</p>
            <ul className="flex flex-col gap-0.5 text-[13px] leading-snug">
              {item.tops.map((t) => (
                <li key={t.modelId} className="flex justify-between gap-3">
                  <span className={`shrink-0 ${t.modelId === item.answerModelId ? "font-bold" : "text-stone-400"}`}>{nameOf(t.modelId)}</span>
                  <span className="truncate text-right">{t.top1 ?? "꼽지 않음"}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex items-center gap-3">
            <a href={questionUrl(item.slug)} target="_blank" rel="noopener" className="shrink-0 text-xs text-stone-400 underline">
              원문 보기
            </a>
            <button type="button" onClick={next} className="flex-1 rounded-xl bg-white py-2.5 text-base font-bold text-stone-900">
              {isLast ? "결과 보기" : "다음 문제"}
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
