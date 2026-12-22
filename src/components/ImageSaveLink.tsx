"use client";

import { useState, type MouseEvent } from "react";

type State = "idle" | "loading" | "failed";
const TIMEOUT_MS = 15_000;

// The image is drawn on the server when asked for, so say so while it is slow and when it fails.
export function ImageSaveLink({ href, filename, label }: { href: string; filename: string; label: string }) {
  const [state, setState] = useState<State>("idle");

  async function save(e: MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    if (state === "loading") return;
    setState("loading");
    try {
      const res = await fetch(href, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (!res.ok) throw new Error(`image request failed: ${res.status}`);
      await res.blob(); // now cached, so the download below starts at once
      const a = document.createElement("a");
      a.href = href;
      a.download = filename;
      a.click();
      setState("idle");
    } catch (error) {
      console.error(error);
      setState("failed");
    }
  }

  return (
    <a href={href} download={filename} onClick={save} aria-busy={state === "loading"} className="rounded-xl border-2 border-stone-900 px-2 py-3 text-center text-sm font-bold">
      <span aria-live="polite">{state === "loading" ? "이미지 만드는 중…" : state === "failed" ? "저장 실패, 다시 시도" : label}</span>
    </a>
  );
}
