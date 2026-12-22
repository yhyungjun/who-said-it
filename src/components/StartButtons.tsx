"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { quizQuery, randomSeed } from "@/lib/share";
import type { Level } from "@/lib/types";

const LEVELS: { level: Level; title: string; desc: string }[] = [
  { level: "easy", title: "쉬움", desc: "보기 2개" },
  { level: "normal", title: "보통", desc: "보기 3개" },
  { level: "hard", title: "어려움", desc: "보기 6개 · 서식 없이 말투만" },
];

export function StartButtons({ week }: { week: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  return (
    <div className="flex flex-col gap-3">
      {LEVELS.map(({ level, title, desc }) => (
        <button
          key={level}
          type="button"
          disabled={isPending}
          onClick={() => startTransition(() => router.push(`/play?${quizQuery({ week, seed: randomSeed(), level })}`))}
          className="flex items-center justify-between rounded-2xl border border-stone-300 bg-white px-5 py-4 text-left shadow-sm transition hover:border-stone-900 active:scale-[0.99] disabled:opacity-60"
        >
          <span className="text-lg font-bold">{title}</span>
          <span className="text-sm text-stone-500">{isPending ? "문제 고르는 중…" : desc}</span>
        </button>
      ))}
    </div>
  );
}
