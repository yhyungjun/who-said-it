import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { loadMatchResult } from "@/lib/match-result";
import { loadFont } from "@/lib/og-font";

const SIZES = { card: { width: 1200, height: 630 }, story: { width: 1080, height: 1920 } };

export async function GET(req: NextRequest) {
  const view = loadMatchResult(Object.fromEntries(req.nextUrl.searchParams));
  if (!view) return new Response("bad result link", { status: 400 });
  const isStory = req.nextUrl.searchParams.get("size") === "story";
  const { summary, names } = view;
  const lines = {
    head: "나랑 맞는 AI는?",
    lead: "나는",
    taste: summary.taste.title,
    tasteLine: summary.taste.line,
    aiLabel: "나랑 가장 잘 맞는 AI",
    best: names[summary.best] ?? summary.best,
    cta: "너는 어떤 유형? who-said-it-two.vercel.app",
    foot: "AI 6곳 실제 답변으로 · 출처: GenRank.com",
  };
  const text = Object.values(lines).join("");
  try {
    const [regular, black] = await Promise.all([loadFont(text, 500), loadFont(text, 900)]);
    const s = isStory ? 1.5 : 1;
    return new ImageResponse(
      (
        <div
          style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#1c1917", color: "#fafaf9", padding: isStory ? 96 : 64, fontFamily: "Noto" }}
        >
          <div style={{ fontSize: 40 * s, color: "#a8a29e" }}>{lines.head}</div>
          {!isStory && <div style={{ position: "absolute", right: 64, top: 48, fontSize: 220, lineHeight: 1 }}>{summary.taste.emoji}</div>}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 * s }}>
            {isStory && <div style={{ fontSize: 260, lineHeight: 1.1 }}>{summary.taste.emoji}</div>}
            <div style={{ fontSize: 40 * s, color: "#d6d3d1" }}>{lines.lead}</div>
            <div style={{ fontSize: (isStory ? 92 : 96) * (isStory ? 1.2 : 1), fontWeight: 900, color: "#6ee7b7", lineHeight: 1.1 }}>{lines.taste}</div>
            {isStory && <div style={{ fontSize: 44, color: "#d6d3d1", lineHeight: 1.5, marginTop: 12 }}>{lines.tasteLine}</div>}
            <div style={{ display: "flex", flexDirection: isStory ? "column" : "row", gap: 16 * s, alignItems: isStory ? "flex-start" : "baseline", marginTop: 28 * s }}>
              <div style={{ fontSize: 34 * s, color: "#a8a29e" }}>{lines.aiLabel}</div>
              <div style={{ fontSize: 64 * s, fontWeight: 900 }}>{lines.best}</div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 * s }}>
            {isStory && <div style={{ fontSize: 40, fontWeight: 900, color: "#fafaf9" }}>{lines.cta}</div>}
            <div style={{ fontSize: 28 * s, color: "#a8a29e" }}>{lines.foot}</div>
          </div>
        </div>
      ),
      {
        ...(isStory ? SIZES.story : SIZES.card),
        fonts: [
          { name: "Noto", data: regular, weight: 500, style: "normal" },
          { name: "Noto", data: black, weight: 900, style: "normal" },
        ],
        headers: { "Cache-Control": "public, max-age=86400, immutable" },
      },
    );
  } catch (e) {
    console.error("og image failed", e);
    return new Response("Failed to generate the image", { status: 500 });
  }
}
