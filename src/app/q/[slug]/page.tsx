import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GenRankLink } from "@/components/GenRankLink";
import { MatchStart } from "@/components/MatchStart";
import { aiPath, findQuestion, questionPath, snippet, topSpread } from "@/lib/browse";
import { LATEST_WEEK, SITE_NAME, getPool, modelNames } from "@/lib/site";

export function generateStaticParams() {
  return (getPool(LATEST_WEEK)?.questions ?? []).map((q) => ({ slug: q.slug }));
}

async function load(params: PageProps<"/q/[slug]">["params"]) {
  const { slug } = await params;
  const pool = getPool(LATEST_WEEK);
  const question = pool && findQuestion(pool, slug);
  return pool && question ? { pool, question } : null;
}

export async function generateMetadata({ params }: PageProps<"/q/[slug]">): Promise<Metadata> {
  const data = await load(params);
  if (!data) return { title: SITE_NAME };
  const { question } = data;
  const { named, distinct } = topSpread(question);
  const title = `${question.text} AI 6곳의 답 비교`;
  const description = `"${question.text}"에 AI ${named}곳이 꼽은 1위는 ${distinct}가지. AI마다 1위로 꼽은 곳과 인용한 출처 수를 비교해 보세요. 데이터 출처: GenRank.com`;
  return {
    title: `${title} · ${SITE_NAME}`,
    description,
    alternates: { canonical: questionPath(question.slug) },
    openGraph: { title, description, images: [`/api/og-page?q=${encodeURIComponent(question.slug)}`] },
  };
}

export default async function QuestionPage({ params }: PageProps<"/q/[slug]">) {
  const data = await load(params);
  if (!data) notFound();
  const { pool, question } = data;
  const names = modelNames(pool);
  const { named, distinct } = topSpread(question);
  const related = pool.questions.filter((q) => q.category === question.category && q.slug !== question.slug);

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 py-8">
      <header className="flex flex-col gap-2">
        <Link href="/q" className="text-sm text-stone-500 underline">
          이번 주 질문 전체
        </Link>
        <p className="text-xs font-semibold text-stone-500">{question.category} · 사람들이 AI에게 물은 질문</p>
        <h1 className="text-2xl font-black leading-snug">“{question.text}”</h1>
        {named > 0 && (
          <p className="text-base text-stone-700">
            AI {named}곳이 꼽은 1위가 <strong className="text-emerald-700">{distinct === 1 ? "모두 같아요" : `${distinct}가지로 갈렸어요`}</strong>
          </p>
        )}
        <p className="flex items-center gap-2 text-xs text-stone-500">
          {LATEST_WEEK} 주 측정
          <GenRankLink slug={question.slug} />
        </p>
      </header>

      <ul className="flex flex-col gap-3">
        {question.answers.map((a) => (
          <li key={a.modelId} className="flex flex-col gap-1.5 rounded-2xl border border-stone-200 bg-white p-4" data-testid="ai-answer">
            <div className="flex items-baseline justify-between gap-3">
              <Link href={aiPath(names[a.modelId])} className="text-sm font-bold underline decoration-stone-300 underline-offset-4">
                {names[a.modelId]}
              </Link>
              <span className="text-xs text-stone-500">출처 {a.citeCount}곳</span>
            </div>
            <p className="text-lg font-black">{a.top1 ? `1위 ${a.top1}` : "1위를 꼽지 않았어요"}</p>
            <p className="text-sm leading-relaxed text-stone-600">{snippet(a.plain)}</p>
          </li>
        ))}
      </ul>
      <p className="text-xs leading-relaxed text-stone-500">
        1위는 그 AI의 답에서 가장 먼저 추천된 곳이에요. 품질이나 판매 순위가 아니에요. 답은 앞부분만 보여 드려요. 전체 답은 GenRank.com에 있어요.
      </p>

      <MatchStart week={LATEST_WEEK} />

      {related.length > 0 && (
        <section>
          <h2 className="mb-2 text-sm font-semibold text-stone-500">{question.category}의 다른 질문</h2>
          <ul className="flex flex-col gap-2 text-sm">
            {related.map((q) => (
              <li key={q.slug}>
                <Link href={questionPath(q.slug)} className="underline">
                  {q.text}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
