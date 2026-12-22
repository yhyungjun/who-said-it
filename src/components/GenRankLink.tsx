import { questionUrl } from "@/lib/site";

export function GenRankLink({ slug, label = "GenRank.com에서 보기" }: { slug: string; label?: string }) {
  return (
    <a href={questionUrl(slug)} target="_blank" rel="noopener" className="shrink-0 text-xs text-stone-500 underline">
      {label}
    </a>
  );
}
