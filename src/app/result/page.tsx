import type { Metadata } from "next";
import Link from "next/link";
import { Notice } from "@/components/Notice";
import { ShareButtons } from "@/components/ShareButtons";
import { QUIZ_LENGTH } from "@/lib/quiz";
import { loadResult } from "@/lib/result";
import { quizQuery, resultQuery } from "@/lib/share";
import { SITE_NAME, questionUrl } from "@/lib/site";

// Quiz content depends only on the URL and is computed in memory; blocking render is fine.
export const instant = false;

export async function generateMetadata({ searchParams }: PageProps<"/result">): Promise<Metadata> {
  const view = loadResult(await searchParams);
  if (!view) return { title: SITE_NAME };
  const title = `AI 감별력 ${view.score}/${QUIZ_LENGTH} · ${view.grade.title}`;
  return {
    title: `${title} · ${SITE_NAME}`,
    openGraph: { title: `${title} — 너도 맞혀 봐`, images: [`/api/og?${resultQuery(view.params)}`] },
  };
}

export default async function ResultPage({ searchParams }: PageProps<"/result">) {
  const view = loadResult(await searchParams);
  if (!view) return <Notice title="결과를 열 수 없어요" body="링크가 잘렸거나 오래됐어요. 새로 하면 1분 만에 내 결과가 나와요." />;
  const { params, score, grade, tally, names, rows, confusion } = view;
  const levelName = { easy: "쉬움", normal: "보통", hard: "어려움" }[params.level];
  const text = `AI 6곳 말투 맞히기 ${score}/${QUIZ_LENGTH} (${levelName}) — ${grade.title}. 너는 몇 개?`;
  const asked = new Map(tally.map((t) => [t.modelId, t]));
  const ranked = [...tally].filter((t) => t.asked > 0);
  const best = ranked[0] && ranked[0].correct > 0 ? ranked[0] : null;
  const worst = ranked.length > 1 && ranked[ranked.length - 1].correct < ranked[ranked.length - 1].asked ? ranked[ranked.length - 1] : null;

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 py-8">
      <section className="flex flex-col items-center gap-3 rounded-3xl bg-stone-900 px-6 py-7 text-center text-white">
        <p className="text-xs text-stone-400">AI 말투 감별 결과 · {levelName}</p>
        <p className="text-5xl" aria-hidden>
          {grade.emoji}
        </p>
        <p className="text-3xl font-black">{grade.title}</p>
        <p className="text-base text-stone-200">
          10문제 중 <strong className="text-2xl font-black text-white" data-testid="score">{score}</strong>개를 맞혔어요
        </p>
        <ol className="flex gap-1.5" aria-label="문제별 맞힘">
          {rows.map((r, i) => (
            <li
              key={i}
              title={`${i + 1}번 ${r.hit ? "맞힘" : "틀림"}`}
              className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${r.hit ? "bg-emerald-400 text-stone-900" : "bg-stone-700 text-stone-400"}`}
            >
              {r.hit ? "✓" : i + 1}
            </li>
          ))}
        </ol>
        <p className="text-sm text-stone-400">{grade.line}</p>
      </section>

      {(best || worst || confusion) && (
        <section className="flex flex-col gap-2">
          {best && (
            <Insight tone="good" label="제일 잘 알아본 AI">
              <strong>{names[best.modelId]}</strong> — {best.asked}번 나와서 {best.correct}번 맞힘
            </Insight>
          )}
          {worst && (
            <Insight tone="bad" label="제일 헷갈린 AI">
              <strong>{names[worst.modelId]}</strong> — {worst.asked}번 나와서 {worst.correct}번 맞힘
            </Insight>
          )}
          {confusion && (
            <Insight tone="info" label="자주 한 착각">
              <strong>{confusion.answer}</strong>의 답을 <strong>{confusion.picked}</strong>(으)로 {confusion.count}번 골랐어요
            </Insight>
          )}
        </section>
      )}

      <ShareButtons
        shareUrl={`/result?${resultQuery(params)}`}
        challengeUrl={`/play?${quizQuery(params)}`}
        cardUrl={`/api/og?${resultQuery(params)}`}
        text={text}
        challengeText={`나는 AI 말투 맞히기 ${score}/${QUIZ_LENGTH}. 같은 10문제로 도전해 봐!`}
      />

      <section>
        <h2 className="mb-2 text-sm font-semibold text-stone-500">AI별 성적</h2>
        <ul className="grid grid-cols-2 gap-2">
          {Object.entries(names).map(([id, name]) => {
            const t = asked.get(id);
            return (
              <li key={id} className="rounded-xl border border-stone-200 bg-white px-3 py-2.5">
                <p className="text-sm font-bold">{name}</p>
                {t ? (
                  <p className="mt-1 flex items-center gap-1 text-xs text-stone-500">
                    {Array.from({ length: t.asked }, (_, k) => (
                      <span key={k} className={`h-2.5 w-2.5 rounded-full ${k < t.correct ? "bg-emerald-500" : "bg-stone-300"}`} />
                    ))}
                    <span className="ml-1">
                      {t.asked}번 중 {t.correct}번 맞힘
                    </span>
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-stone-400">이번엔 안 나왔어요</p>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-stone-500">문제별 돌아보기</h2>
        <ol className="flex flex-col divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
          {rows.map((r, i) => (
            <li key={i} className="flex gap-3 px-3 py-2.5">
              <span className={`mt-0.5 text-sm font-black ${r.hit ? "text-emerald-600" : "text-rose-500"}`}>{r.hit ? "O" : "X"}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm">
                  {i + 1}. {r.question}
                </p>
                <p className="text-xs text-stone-500">
                  정답 <strong className="text-stone-800">{r.answer}</strong>
                  {r.picked && (
                    <>
                      {" · "}내 선택 <span className="text-rose-500">{r.picked}</span>
                    </>
                  )}
                  {" · "}
                  <a href={questionUrl(r.slug)} target="_blank" rel="noopener" className="underline">
                    원문
                  </a>
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="flex justify-center gap-4 text-sm">
        <Link href={`/play?${quizQuery(params)}`} className="underline">
          같은 문제 다시
        </Link>
        <Link href="/" className="underline">
          새 문제 풀기
        </Link>
      </div>
    </main>
  );
}

function Insight({ tone, label, children }: { tone: "good" | "bad" | "info"; label: string; children: React.ReactNode }) {
  const color = { good: "border-emerald-200 bg-emerald-50", bad: "border-rose-200 bg-rose-50", info: "border-amber-200 bg-amber-50" }[tone];
  return (
    <div className={`rounded-xl border px-4 py-2.5 text-sm ${color}`}>
      <p className="text-xs font-semibold text-stone-500">{label}</p>
      <p className="mt-0.5 text-stone-800">{children}</p>
    </div>
  );
}
