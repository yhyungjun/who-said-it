import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Notice } from "@/components/Notice";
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
    return <Notice title="이 주의 문제는 더 이상 없어요" body="오래된 링크예요. 이번 주 질문으로 새로 해 보세요." action="이번 주 문제로 하기" />;
  }
  return <MatchGame key={`${params.week}-${params.seed}`} rounds={buildMatch(pool, params.seed)} params={params} />;
}
