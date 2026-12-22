"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { matchQuery } from "@/lib/match";
import { randomSeed } from "@/lib/share";

export function MatchStart({ week }: { week: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => startTransition(() => router.push(`/match?${matchQuery({ week, seed: randomSeed(), friend: null })}`))}
      className="flex flex-col gap-1 rounded-3xl bg-stone-900 px-6 py-6 text-left text-white shadow-md transition active:scale-[0.99]"
    >
      <span className="text-xs font-semibold text-emerald-300">1분 · 8번 고르기</span>
      <span className="text-3xl" aria-hidden>
        🐰🐻🐥
      </span>
      <span className="text-2xl font-black">{isPending ? "질문 고르는 중…" : "나랑 맞는 AI 찾기"}</span>
      <span className="text-sm text-stone-300">AI 이름을 가린 답 3개 중 마음에 드는 걸 고르면, 나와 가장 잘 맞는 AI와 내 답변 취향을 알려 드려요.</span>
    </button>
  );
}
