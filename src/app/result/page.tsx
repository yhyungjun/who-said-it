import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShareButtons } from "@/components/ShareButtons";
import { SampleBanner } from "@/components/SampleBanner";
import { QUIZ_LENGTH } from "@/lib/quiz";
import { bestAndWorst, loadResult } from "@/lib/result";
import { quizQuery, resultQuery } from "@/lib/share";
import { SITE_NAME } from "@/lib/site";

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
  if (!view) redirect("/");
  const { params, score, grade, tally, names } = view;
  const { best, worst } = bestAndWorst(view);
  const levelName = { easy: "쉬움", normal: "보통", hard: "어려움" }[params.level];
  const text = `AI 6곳 말투 맞히기 ${score}/${QUIZ_LENGTH} (${levelName}) — ${grade.title}. 너는 몇 개?`;

  return (
    <>
      <SampleBanner week={params.week} />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 py-8">
        <section className="flex flex-col items-center gap-2 rounded-3xl bg-stone-900 px-6 py-8 text-center text-white">
          <p className="text-sm text-stone-400">AI 감별력 · {levelName}</p>
          <p className="text-6xl font-black tabular-nums" data-testid="score">
            {score}
            <span className="text-3xl text-stone-500">/{QUIZ_LENGTH}</span>
          </p>
          <p className="text-2xl font-bold">{grade.title}</p>
          <p className="text-sm text-stone-300">{grade.line}</p>
          {(best || worst) && (
            <p className="mt-2 text-sm text-stone-200">
              {best && <>가장 잘 알아본 AI: <strong>{best}</strong></>}
              {best && worst && <br />}
              {worst && <>헷갈린 AI: <strong>{worst}</strong></>}
            </p>
          )}
        </section>

        <ShareButtons
          shareUrl={`/result?${resultQuery(params)}`}
          challengeUrl={`/play?${quizQuery(params)}`}
          cardUrl={`/api/og?${resultQuery(params)}`}
          text={text}
          challengeText={`나는 AI 말투 맞히기 ${score}/${QUIZ_LENGTH}. 같은 10문제로 도전해 봐!`}
        />

        <section>
          <h2 className="mb-2 text-sm font-semibold text-stone-500">AI별로 맞힌 횟수</h2>
          <ul className="flex flex-col gap-1.5">
            {tally.map((t) => (
              <li key={t.modelId} className="flex items-center gap-3 text-sm">
                <span className="w-32 shrink-0 font-medium">{names[t.modelId] ?? t.modelId}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-stone-200">
                  <span className="block h-full bg-stone-900" style={{ width: `${(t.correct / t.asked) * 100}%` }} />
                </span>
                <span className="w-10 text-right tabular-nums text-stone-600">
                  {t.correct}/{t.asked}
                </span>
              </li>
            ))}
          </ul>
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
    </>
  );
}
