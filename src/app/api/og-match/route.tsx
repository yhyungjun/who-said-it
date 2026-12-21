import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { loadMatchResult } from "@/lib/match-result";
import { loadFont } from "@/lib/og-font";

export async function GET(req: NextRequest) {
  const view = loadMatchResult(Object.fromEntries(req.nextUrl.searchParams));
  if (!view) return new Response("bad result link", { status: 400 });
  const { summary, names } = view;
  const lines = {
    head: "나랑 맞는 AI 찾기",
    lead: "나와 가장 잘 맞는 AI는",
    best: names[summary.best] ?? summary.best,
    tasteLabel: "내 답변 취향",
    taste: summary.taste.title,
    foot: "AI 6곳 실제 답변으로 · 출처: GenRank.com",
  };
  const text = Object.values(lines).join("");
  try {
    const [regular, black] = await Promise.all([loadFont(text, 500), loadFont(text, 900)]);
    return new ImageResponse(
      (
        <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#1c1917", color: "#fafaf9", padding: 72, fontFamily: "Noto" }}>
          <div style={{ fontSize: 40, color: "#a8a29e" }}>{lines.head}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontSize: 40, color: "#d6d3d1" }}>{lines.lead}</div>
            <div style={{ fontSize: lines.best.length > 12 ? 96 : 130, fontWeight: 900, lineHeight: 1.05 }}>{lines.best}</div>
            <div style={{ display: "flex", gap: 20, alignItems: "baseline", marginTop: 16 }}>
              <div style={{ fontSize: 34, color: "#a8a29e" }}>{lines.tasteLabel}</div>
              <div style={{ fontSize: 56, fontWeight: 900, color: "#6ee7b7" }}>{lines.taste}</div>
            </div>
          </div>
          <div style={{ fontSize: 28, color: "#a8a29e" }}>{lines.foot}</div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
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
