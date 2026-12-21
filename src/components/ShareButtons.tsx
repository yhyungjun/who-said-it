"use client";

import { useState } from "react";

type Props = { shareUrl: string; challengeUrl: string; text: string; cardUrl: string };

export function ShareButtons({ shareUrl, challengeUrl, text, cardUrl }: Props) {
  const [copied, setCopied] = useState<string | null>(null);

  async function share(url: string, label: string) {
    const absolute = new URL(url, window.location.origin).toString();
    if (navigator.share) {
      try {
        await navigator.share({ title: "누가 한 말일까?", text, url: absolute });
        return;
      } catch {
        // user closed the share sheet; fall back to copying
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${absolute}`);
      setCopied(label);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      window.prompt("이 링크를 복사하세요", absolute);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => share(challengeUrl, "challenge")}
        className="rounded-xl bg-stone-900 py-3.5 text-base font-bold text-white"
      >
        {copied === "challenge" ? "복사했어요!" : "같은 문제로 친구에게 도전장 보내기"}
      </button>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => share(shareUrl, "result")}
          className="rounded-xl border-2 border-stone-900 py-3 text-sm font-bold"
        >
          {copied === "result" ? "복사했어요!" : "내 결과 공유"}
        </button>
        <a href={cardUrl} download="who-said-it.png" className="rounded-xl border-2 border-stone-900 py-3 text-center text-sm font-bold">
          점수 카드 저장
        </a>
      </div>
    </div>
  );
}
