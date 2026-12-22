import type { Metadata } from "next";
import Link from "next/link";
import { Notice } from "@/components/Notice";
import { ShareButtons } from "@/components/ShareButtons";
import { challengeQuery, friendMood, matchResultQuery, MATCH_ROUNDS, tasteOf } from "@/lib/match";
import { loadMatchResult, type FriendView } from "@/lib/match-result";
import { SITE_NAME, questionUrl } from "@/lib/site";

export const instant = false;

export async function generateMetadata({ searchParams }: PageProps<"/match/result">): Promise<Metadata> {
  const view = loadMatchResult(await searchParams);
  if (!view) return { title: SITE_NAME };
  const { taste, best } = view.summary;
  const title = `나는 ${taste.title}, 나랑 맞는 AI는 ${view.names[best]}`;
  return {
    title: `${title} · ${SITE_NAME}`,
    openGraph: { title: `${title} — 너는 어떤 유형?`, images: [`/api/og-match?${matchResultQuery(view.params)}`] },
  };
}

export default async function MatchResultPage({ searchParams }: PageProps<"/match/result">) {
  const view = loadMatchResult(await searchParams);
  if (!view) return <Notice title="결과를 열 수 없어요" body="링크가 잘렸거나 오래됐어요. 새로 하면 1분 만에 내 결과가 나와요." />;
  const { params, rounds, summary, friend, names } = view;
  const { taste } = summary;
  const bestName = names[summary.best];
  const top = summary.matches[0];
  const good = tasteOf(taste.goodWith);
  const bad = tasteOf(taste.badWith);
  const query = matchResultQuery(params);

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 py-8">
      {friend && <FriendCard friend={friend} names={names} />}

      <section className="flex flex-col items-center gap-3 rounded-3xl bg-stone-900 px-6 py-7 text-center text-white">
        <p className="text-xs text-stone-400">나랑 맞는 AI 찾기 결과</p>
        <p className="text-7xl" aria-hidden>
          {taste.emoji}
        </p>
        <p className="text-sm text-stone-300">나는</p>
        <p className="text-3xl font-black text-emerald-300" data-testid="taste">
          {taste.title}
        </p>
        <p className="text-sm leading-relaxed text-stone-300">{taste.line}</p>
        <div className="mt-2 w-full rounded-2xl bg-stone-800 px-4 py-3">
          <p className="text-xs text-stone-400">나랑 가장 잘 맞는 AI</p>
          <p className="text-2xl font-black" data-testid="best-match">
            {bestName}
          </p>
          <p className="text-xs text-stone-400">
            {top.shown}번 나와서 {top.picked}번 골랐어요
            {summary.tiedBest.length > 0 && ` · 동점 중 고른 답의 서식·출처 수가 더 비슷한 AI`}
          </p>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5">
          <p className="text-xs font-semibold text-stone-500">잘 맞는 유형</p>
          <p className="font-bold">
            {good.emoji} {good.title}
          </p>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5">
          <p className="text-xs font-semibold text-stone-500">안 맞는 유형</p>
          <p className="font-bold">
            {bad.emoji} {bad.title}
          </p>
        </div>
      </section>

      <ShareButtons
        shareUrl={`/match/result?${query}`}
        challengeUrl={`/match?${challengeQuery(params)}`}
        cardUrl={`/api/og-match?${query}`}
        storyUrl={`/api/og-match?${query}&size=story`}
        text={`나는 ${taste.emoji} '${taste.title}', 나랑 맞는 AI는 ${bestName}. 너는 어떤 유형이야?`}
        challengeText={`나는 ${taste.emoji} '${taste.title}'이래. 같은 질문 8개로 해 보고 나랑 AI 취향 궁합 확인해 봐!`}
        challengeLabel="친구랑 AI 취향 궁합 보기 (링크 보내기)"
        cardLabel="결과 카드 저장"
      />

      <section>
        <h2 className="mb-2 text-sm font-semibold text-stone-500">AI별 궁합</h2>
        <ul className="flex flex-col gap-2 rounded-xl border border-stone-200 bg-white p-3">
          {summary.matches.map((m) => (
            <li key={m.modelId} className="flex items-center gap-3 text-sm">
              <span className="w-28 shrink-0 font-bold">{names[m.modelId]}</span>
              <span className="h-3 flex-1 overflow-hidden rounded-full bg-stone-100">
                <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${Math.round((m.picked / m.shown) * 100)}%` }} />
              </span>
              <span className="w-16 shrink-0 text-right tabular-nums text-stone-600">
                {m.picked}/{m.shown}번
              </span>
            </li>
          ))}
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
                {params.friend && (
                  <>
                    {" · "}친구 {params.friend[i] === params.picks[i] ? <strong>같은 답</strong> : names[r.options[params.friend[i]].modelId]}
                  </>
                )}
                {" · "}
                <a href={questionUrl(r.slug)} target="_blank" rel="noopener" className="underline">
                  원문
                </a>
              </p>
            </li>
          ))}
        </ol>
        <p className="mt-2 text-xs text-stone-500">
          {MATCH_ROUNDS}번 모두 AI 이름을 가린 실제 답변이었어요. 유형은 내가 고른 답과 보여 준 답 전체의 서식(목록인지)과 출처 수를 비교해 정했어요.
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

function FriendCard({ friend, names }: { friend: FriendView; names: Record<string, string> }) {
  const { compare, summary } = friend;
  const mood = friendMood(compare.percent);
  return (
    <section className="flex flex-col items-center gap-2 rounded-3xl border-2 border-emerald-500 bg-emerald-50 px-5 py-5 text-center" data-testid="friend-card">
      <p className="text-xs font-semibold text-emerald-800">친구와 AI 취향 궁합</p>
      <p className="text-5xl font-black text-emerald-700">
        <span aria-hidden>{mood.emoji}</span> {compare.percent}%
      </p>
      <p className="text-base font-bold text-emerald-900">{mood.line}</p>
      <p className="text-sm text-stone-700">
        8번 중 <strong>{compare.same}번</strong> 같은 답을 골랐어요
      </p>
      <p className="text-sm text-stone-600">
        친구는 {summary.taste.emoji} <strong>{summary.taste.title}</strong>, 맞는 AI는 <strong>{names[summary.best]}</strong>
        {compare.sameAI && " (나랑 같아요!)"}
      </p>
    </section>
  );
}
