import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShareButtons } from "@/components/ShareButtons";
import { matchQuery, matchResultQuery, MATCH_ROUNDS } from "@/lib/match";
import { joinNames, loadMatchResult } from "@/lib/match-result";
import { SITE_NAME, questionUrl } from "@/lib/site";

export const instant = false;

export async function generateMetadata({ searchParams }: PageProps<"/match/result">): Promise<Metadata> {
  const view = loadMatchResult(await searchParams);
  if (!view) return { title: SITE_NAME };
  const title = `나랑 맞는 AI는 ${view.names[view.summary.best]} · ${view.summary.taste.title}`;
  return {
    title: `${title} · ${SITE_NAME}`,
    openGraph: { title: `${title} — 너랑 맞는 AI는?`, images: [`/api/og-match?${matchResultQuery(view.params)}`] },
  };
}

export default async function MatchResultPage({ searchParams }: PageProps<"/match/result">) {
  const view = loadMatchResult(await searchParams);
  if (!view) redirect("/");
  const { params, rounds, summary, names } = view;
  const bestNames = names[summary.best];
  const top = summary.matches[0];

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 py-8">
      <section className="flex flex-col items-center gap-3 rounded-3xl bg-stone-900 px-6 py-7 text-center text-white">
        <p className="text-xs text-stone-400">나랑 맞는 AI 찾기 결과</p>
        <p className="text-sm text-stone-300">당신과 가장 잘 맞는 AI는</p>
        <p className="text-4xl font-black" data-testid="best-match">
          {bestNames}
        </p>
        <p className="text-sm text-stone-300">
          {top.shown}번 나와서 {top.picked}번 골랐어요
          {summary.tiedBest.length > 0 && (
            <>
              <br />
              <span className="text-xs text-stone-400">
                {joinNames(summary.tiedBest, names)}와(과) 동점이라, 고른 답의 취향이 더 비슷한 쪽으로 정했어요
              </span>
            </>
          )}
        </p>
        <div className="mt-2 w-full rounded-2xl bg-stone-800 px-4 py-3">
          <p className="text-xs text-stone-400">내 답변 취향</p>
          <p className="text-xl font-black text-emerald-300">{summary.taste.title}</p>
          <p className="mt-1 text-sm leading-relaxed text-stone-300">{summary.taste.line}</p>
        </div>
      </section>

      <ShareButtons
        shareUrl={`/match/result?${matchResultQuery(params)}`}
        challengeUrl={`/match?${matchQuery(params)}`}
        cardUrl={`/api/og-match?${matchResultQuery(params)}`}
        text={`나랑 맞는 AI는 ${bestNames}, 답변 취향은 '${summary.taste.title}'. 너랑 맞는 AI는?`}
        challengeText={`나랑 맞는 AI는 ${bestNames}였어. 같은 질문으로 해 봐, 너는 누구랑 맞을까?`}
        challengeLabel="친구는 어떤 AI랑 맞을까? 같은 질문 보내기"
        cardLabel="결과 카드 저장"
      />

      <section>
        <h2 className="mb-2 text-sm font-semibold text-stone-500">AI별 궁합</h2>
        <ul className="flex flex-col gap-2 rounded-xl border border-stone-200 bg-white p-3">
          {summary.matches.map((m) => {
            const pct = Math.round((m.picked / m.shown) * 100);
            return (
              <li key={m.modelId} className="flex items-center gap-3 text-sm">
                <span className="w-28 shrink-0 font-bold">{names[m.modelId]}</span>
                <span className="h-3 flex-1 overflow-hidden rounded-full bg-stone-100">
                  <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
                </span>
                <span className="w-16 shrink-0 text-right tabular-nums text-stone-600">
                  {m.picked}/{m.shown}번
                </span>
              </li>
            );
          })}
        </ul>
        {summary.worst && (
          <p className="mt-2 text-sm text-stone-600">
            가장 안 맞는 AI: <strong>{names[summary.worst]}</strong>
          </p>
        )}
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-stone-500">내가 고른 답은 누구 것이었을까</h2>
        <ol className="flex flex-col divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
          {rounds.map((r, i) => (
            <li key={r.slug} className="px-3 py-2.5">
              <p className="truncate text-sm">
                {i + 1}. {r.question}
              </p>
              <p className="text-xs text-stone-500">
                고른 답 <strong className="text-emerald-700">{names[r.options[params.picks[i]].modelId]}</strong>
                {" · "}나머지 {r.options.filter((_, k) => k !== params.picks[i]).map((o) => names[o.modelId]).join(", ")}
                {" · "}
                <a href={questionUrl(r.slug)} target="_blank" rel="noopener" className="underline">
                  원문
                </a>
              </p>
            </li>
          ))}
        </ol>
        <p className="mt-2 text-xs text-stone-500">
          {MATCH_ROUNDS}번 모두 AI 이름을 가린 실제 답변이었어요. 취향은 내가 고른 답과 보여 준 답 전체의 서식(목록인지)과 출처 수를 비교해 정했어요.
        </p>
      </section>

      <div className="flex justify-center gap-4 text-sm">
        <Link href="/" className="underline">
          처음으로
        </Link>
        <Link href="/#quiz" className="underline">
          말투 맞히기 퀴즈 하기
        </Link>
      </div>
    </main>
  );
}
