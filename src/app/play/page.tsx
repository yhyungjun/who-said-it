import { redirect } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { Game } from "@/components/Game";
import { SampleBanner } from "@/components/SampleBanner";
import { buildQuiz } from "@/lib/quiz";
import { parseQuizParams } from "@/lib/share";
import { LATEST_WEEK, QUIZ_NAME, SITE_NAME, getPool, modelNames } from "@/lib/site";

// Quiz content depends only on the URL and is computed in memory; blocking render is fine.
export const instant = false;

export const metadata: Metadata = { title: `${QUIZ_NAME} 말투 맞히기 · ${SITE_NAME}` };

export default async function PlayPage({ searchParams }: PageProps<"/play">) {
  const params = parseQuizParams(await searchParams, LATEST_WEEK);
  if (!params) redirect("/");
  const pool = getPool(params.week);
  if (!pool) {
    return (
      <main className="mx-auto max-w-md flex-1 px-5 py-16 text-center">
        <p className="text-lg font-bold">이 주의 문제는 더 이상 없어요.</p>
        <Link href="/" className="mt-4 inline-block underline">
          이번 주 문제 풀기
        </Link>
      </main>
    );
  }
  const items = buildQuiz(pool, params.seed, params.level);
  return (
    <>
      <SampleBanner week={params.week} />
      <Game key={`${params.week}-${params.seed}-${params.level}`} items={items} names={modelNames(pool)} params={params} />
    </>
  );
}
