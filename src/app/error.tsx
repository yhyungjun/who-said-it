"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main role="alert" className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-5 py-16 text-center">
      <h1 className="text-2xl font-black">화면을 불러오지 못했어요</h1>
      <p className="text-sm leading-relaxed text-stone-600">잠깐 문제가 생겼어요. 다시 시도해도 안 되면 처음 화면에서 새로 시작해 주세요.</p>
      <button type="button" onClick={() => retry()} className="rounded-xl bg-stone-900 px-6 py-3 text-base font-bold text-white">
        다시 시도
      </button>
      {/* full reload on purpose: client state may be what broke */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" className="text-sm underline">
        처음 화면으로
      </a>
    </main>
  );
}
