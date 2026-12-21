import { GENRANK_HOME } from "@/lib/site";

export function SourceFooter() {
  return (
    <footer className="mt-auto border-t border-stone-200 px-5 py-4 text-center text-xs text-stone-500">
      <p>
        출처:{" "}
        <a href={GENRANK_HOME} target="_blank" rel="noopener" className="font-semibold text-stone-700 underline">
          GenRank.com
        </a>
        {" · "}AI 답변은 GenRank.com이 매주 측정해 공개한 원문입니다.
      </p>
      <p className="mt-1">AI가 한 말을 보여 줄 뿐, 어떤 브랜드도 추천하거나 보증하지 않습니다.</p>
    </footer>
  );
}
