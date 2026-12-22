import { redirect } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { MatchGame } from "@/components/MatchGame";
import { buildMatch, parseMatchParams } from "@/lib/match";
import { LATEST_WEEK, SITE_NAME, getPool } from "@/lib/site";

// Rounds depend only on the URL and are computed in memory; blocking render is fine.
export const instant = false;

export const metadata: Metadata = { title: `나랑 맞는 AI 찾기 · ${SITE_NAME}` };

export default async function MatchPage({ searchParams }: PageProps<"/match">) {
  const params = parseMatchParams(await searchParams, LATEST_WEEK);
  if (!params) redirect("/");
  const pool = getPool(params.week);
  if (!pool) {
    return (
      <main className="mx-auto max-w-md flex-1 px-5 py-16 text-center">
        <p className="text-lg font-bold">이 주의 문제는 더 이상 없어요.</p>
        <Link href="/" className="mt-4 inline-block underline">
          이번 주 문제로 하기
        </Link>
      </main>
    );
  }
  return <MatchGame key={`${params.week}-${params.seed}`} rounds={buildMatch(pool, params.seed)} params={params} />;
}
