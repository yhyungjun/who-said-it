import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GenRankLink } from "@/components/GenRankLink";
import { MatchStart } from "@/components/MatchStart";
import { aiKey, aiPath, buildAiPage, questionPath } from "@/lib/browse";
import { LATEST_WEEK, SITE_NAME, getPool } from "@/lib/site";

const PICKS_SHOWN = 12;

export function generateStaticParams() {
  return (getPool(LATEST_WEEK)?.models ?? []).map((m) => ({ key: aiKey(m.name) }));
}

async function load(params: PageProps<"/ai/[key]">["params"]) {
  const { key } = await params;
  const pool = getPool(LATEST_WEEK);
  const page = pool && buildAiPage(pool, key);
  return pool && page ? { pool, page } : null;
}

export async function generateMetadata({ params }: PageProps<"/ai/[key]">): Promise<Metadata> {
  const data = await load(params);
  if (!data) return { title: SITE_NAME };
  const { page } = data;
  const title = `${page.name} 답변 습관`;
  const description = `${page.name}의 실제 답변 ${page.answered}개를 셌어요. 답 하나에 출처를 평균 ${page.cites}곳 달고, 답의 ${page.listPercent}%를 목록으로 정리했어요. 데이터 출처: GenRank.com`;
  return {
    title: `${title} · ${SITE_NAME}`,
    description,
    alternates: { canonical: `/ai/${page.key}` },
    openGraph: { title, description, images: [`/api/og-page?ai=${page.key}`] },
  };
}

export default async function AiPage({ params }: PageProps<"/ai/[key]">) {
  const data = await load(params);
  if (!data) notFound();
  const { pool, page } = data;
  const stats = [
    { label: "답 하나에 단 출처", value: `평균 ${page.cites}곳` },
    { label: "목록으로 정리한 답", value: `${page.listPercent}%` },
    { label: "다른 AI와 1위가 같았던 질문", value: `${page.compared}개 중 ${page.sameTop}개` },
  ];

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 py-8">
      <header className="flex flex-col gap-2">
        <Link href="/" className="text-sm text-stone-500 underline">
          {SITE_NAME}
        </Link>
        <h1 className="text-3xl font-black">{page.name} 답변 습관</h1>
        <p className="text-sm text-stone-600">
          {LATEST_WEEK} 주에 측정된 실제 답변 {page.answered}개로 셌어요. 목록인지는 답의 앞부분을 보고 정했어요.
        </p>
      </header>

      <dl className="divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white">
        {stats.map((s) => (
          <div key={s.label} className="flex items-baseline justify-between gap-3 px-4 py-3">
            <dt className="text-sm text-stone-600">{s.label}</dt>
            <dd className="text-lg font-black">{s.value}</dd>
          </div>
        ))}
      </dl>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-stone-500">{page.name}의 1위</h2>
        <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
          {page.picks.slice(0, PICKS_SHOWN).map((p) => (
            <li key={p.slug} className="flex flex-col gap-0.5 px-3 py-2.5">
              <Link href={questionPath(p.slug)} className="text-sm">
                {p.text}
              </Link>
              <p className="flex items-center justify-between gap-3">
                <strong className="text-sm">{p.top1}</strong>
                <GenRankLink slug={p.slug} label="GenRank" />
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-stone-500">AI가 답에서 가장 먼저 추천한 곳이에요. 품질이나 판매 순위가 아니에요.</p>
      </section>

      <MatchStart week={LATEST_WEEK} />

      <nav aria-label="다른 AI" className="flex flex-wrap gap-2">
        {pool.models
          .filter((m) => m.id !== page.id)
          .map((m) => (
            <Link key={m.id} href={aiPath(m.name)} className="rounded-full bg-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700">
              {m.name}
            </Link>
          ))}
      </nav>
    </main>
  );
}
