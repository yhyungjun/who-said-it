import type { Metadata } from "next";
import Link from "next/link";
import { GenRankLink } from "@/components/GenRankLink";
import { groupByCategory, questionPath } from "@/lib/browse";
import { LATEST_WEEK, SITE_NAME, getPool } from "@/lib/site";

const TITLE = "이번 주 AI에게 물은 질문";
const DESCRIPTION = "같은 질문에 AI 6곳이 1위로 꼽은 곳과 출처 수를 질문별로 비교해 보세요. 데이터 출처: GenRank.com";

export const metadata: Metadata = {
  title: `${TITLE} · ${SITE_NAME}`,
  description: DESCRIPTION,
  alternates: { canonical: "/q" },
  openGraph: { title: TITLE, description: DESCRIPTION, images: ["/api/og-page"] },
};

export default function QuestionsPage() {
  const pool = getPool(LATEST_WEEK);
  const groups = pool ? groupByCategory(pool) : [];
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 py-8">
      <header className="flex flex-col gap-2">
        <Link href="/" className="text-sm text-stone-500 underline">
          {SITE_NAME}
        </Link>
        <h1 className="text-2xl font-black">{TITLE}</h1>
        <p className="text-sm text-stone-600">
          {LATEST_WEEK} 주 측정 · 질문을 누르면 AI마다 무엇을 1위로 꼽았는지 볼 수 있어요.
        </p>
      </header>
      {groups.length === 0 && <p className="rounded-xl bg-stone-100 px-4 py-6 text-center text-sm">이번 주 질문이 아직 없어요. 조금 뒤에 다시 와 주세요.</p>}
      {groups.map((g) => (
        <section key={g.category}>
          <h2 className="mb-2 text-sm font-semibold text-stone-500">{g.category}</h2>
          <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
            {g.questions.map((q) => (
              <li key={q.slug} className="flex items-center justify-between gap-3 px-3 py-2.5">
                <Link href={questionPath(q.slug)} prefetch={false} className="text-sm font-medium">
                  {q.text}
                </Link>
                <GenRankLink slug={q.slug} label="GenRank" />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
