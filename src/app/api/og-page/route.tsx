import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { buildAiPage, findQuestion, topSpread } from "@/lib/browse";
import { loadFont } from "@/lib/og-font";
import { LATEST_WEEK, SITE_NAME, getPool } from "@/lib/site";

type Card = { head: string; title: string; sub: string; emoji: string };

// Share image for the home page, a question page (?q=<slug>) or an AI page (?ai=<key>).
function cardFor(params: URLSearchParams): Card | null {
  const slug = params.get("q");
  const ai = params.get("ai");
  const pool = getPool(LATEST_WEEK);
  if (!slug && !ai) {
    return { head: "AI 6곳의 실제 답변으로 노는 게임", title: SITE_NAME, sub: "이름을 가린 답 8번 고르면 내 유형과 맞는 AI가 나와요", emoji: "🐰🐻🐥" };
  }
  if (!pool) return null;
  if (slug) {
    const q = findQuestion(pool, slug);
    if (!q) return null;
    const { named, distinct } = topSpread(q);
    return { head: `${q.category} · AI에게 물은 질문`, title: q.text, sub: `AI ${named}곳이 꼽은 1위는 ${distinct}가지`, emoji: "" };
  }
  const page = buildAiPage(pool, ai!);
  if (!page) return null;
  return { head: "이 AI는 이렇게 답해요", title: page.name, sub: `답 하나에 출처 평균 ${page.cites}곳 · 목록으로 정리한 답 ${page.listPercent}%`, emoji: "" };
}

export async function GET(req: NextRequest) {
  const card = cardFor(req.nextUrl.searchParams);
  if (!card) return new Response("unknown page", { status: 404 });
  const foot = `${LATEST_WEEK} 주 측정 · 출처: GenRank.com`;
  const text = [card.head, card.title, card.sub, foot].join("");
  try {
    const [regular, black] = await Promise.all([loadFont(text, 500), loadFont(text, 900)]);
    return new ImageResponse(
      (
        <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#1c1917", color: "#fafaf9", padding: 72, fontFamily: "Noto" }}>
          <div style={{ fontSize: 36, color: "#6ee7b7" }}>{card.head}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: card.emoji ? 14 : 28 }}>
            {card.emoji && <div style={{ fontSize: 80 }}>{card.emoji}</div>}
            <div style={{ fontSize: card.title.length > 14 ? 72 : 112, fontWeight: 900, lineHeight: 1.2, wordBreak: "keep-all" }}>{card.title}</div>
            <div style={{ fontSize: 38, color: "#d6d3d1" }}>{card.sub}</div>
          </div>
          <div style={{ fontSize: 28, color: "#a8a29e" }}>{foot}</div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
        fonts: [
          { name: "Noto", data: regular, weight: 500, style: "normal" },
          { name: "Noto", data: black, weight: 900, style: "normal" },
        ],
        headers: { "Cache-Control": "public, max-age=86400" },
      },
    );
  } catch (e) {
    console.error("og page image failed", e);
    return new Response("Failed to generate the image", { status: 500 });
  }
}
