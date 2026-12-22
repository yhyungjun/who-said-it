"use client";

import { useState } from "react";

type Props = {
  shareUrl: string;
  challengeUrl: string;
  text: string;
  challengeText: string;
  cardUrl: string;
  challengeLabel?: string;
  cardLabel?: string;
  storyUrl?: string;
};
type Copied = { label: string; url: string } | null;

function copyFallback(value: string): boolean {
  const area = document.createElement("textarea");
  area.value = value;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand("copy");
  area.remove();
  return ok;
}

export function ShareButtons({
  shareUrl,
  challengeUrl,
  text,
  challengeText,
  cardUrl,
  challengeLabel = "같은 문제로 친구에게 도전장 보내기",
  cardLabel = "점수 카드 저장",
  storyUrl,
}: Props) {
  const [copied, setCopied] = useState<Copied>(null);

  async function share(path: string, message: string, label: string) {
    const url = new URL(path, window.location.origin).toString();
    // share sheet only on touch devices; desktop share sheets can open silently or not at all
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    if (isTouch && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: document.title, text: message, url });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    const value = `${message}\n${url}`;
    let ok = false;
    try {
      await navigator.clipboard.writeText(value);
      ok = true;
    } catch {
      ok = copyFallback(value);
    }
    setCopied({ label: ok ? label : "failed", url });
  }

  const done = (label: string) => copied?.label === label;

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => share(challengeUrl, challengeText, "challenge")}
        className="rounded-xl bg-stone-900 py-3.5 text-base font-bold text-white active:scale-[0.99]"
      >
        {done("challenge") ? "도전장 링크를 복사했어요!" : challengeLabel}
      </button>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => share(shareUrl, text, "result")}
          className="rounded-xl border-2 border-stone-900 py-3 text-sm font-bold active:scale-[0.99]"
        >
          {done("result") ? "복사했어요!" : "내 결과 공유"}
        </button>
        <a href={cardUrl} download="who-said-it.png" className="rounded-xl border-2 border-stone-900 py-3 text-center text-sm font-bold">
          {cardLabel}
        </a>
      </div>
      {storyUrl && (
        <a href={storyUrl} download="my-ai-story.png" className="rounded-xl border-2 border-stone-900 py-3 text-center text-sm font-bold">
          인스타 스토리용 이미지 저장
        </a>
      )}
      {copied && (
        <p className="break-all rounded-lg bg-stone-100 px-3 py-2 text-xs text-stone-600" data-testid="copied-link">
          {copied.label === "failed" ? "자동 복사가 막혀 있어요. 아래 링크를 길게 눌러 복사하세요: " : "카톡이나 메신저에 붙여 넣으세요: "}
          <a href={copied.url} className="underline">
            {copied.url}
          </a>
        </p>
      )}
    </div>
  );
}
