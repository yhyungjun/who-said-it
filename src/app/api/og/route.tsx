import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { QUIZ_LENGTH } from "@/lib/quiz";
import { bestAndWorst, loadResult } from "@/lib/result";

// Satori has no Hangul glyphs: fetch a Noto Sans KR subset with only the characters we draw.
async function loadFont(text: string, weight: number): Promise<ArrayBuffer> {
  const cssUrl = `https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@${weight}&text=${encodeURIComponent(text)}`;
  const css = await (await fetch(cssUrl)).text();
  const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
  if (!src) throw new Error("font subset not found");
  return (await fetch(src)).arrayBuffer();
}

export async function GET(req: NextRequest) {
  const view = loadResult(Object.fromEntries(req.nextUrl.searchParams));
  if (!view) return new Response("bad result link", { status: 400 });
  const { best } = bestAndWorst(view);
  const level = { easy: "쉬움", normal: "보통", hard: "어려움" }[view.params.level];
  const lines = {
    head: `누가 한 말일까? · ${level}`,
    score: `${view.score}/${QUIZ_LENGTH}`,
    dots: "✓123456789",
    grade: view.grade.title,
    sub: best ? `가장 잘 알아본 AI: ${best}` : view.grade.line,
    foot: "AI 6곳 말투 맞히기 · 출처: GenRank.com",
  };
  const text = Object.values(lines).join("");
  try {
    const [regular, black] = await Promise.all([loadFont(text, 500), loadFont(text, 900)]);
    return new ImageResponse(
      (
        <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#1c1917", color: "#fafaf9", padding: 72, fontFamily: "Noto" }}>
          <div style={{ fontSize: 40, color: "#a8a29e" }}>{lines.head}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontSize: 150, fontWeight: 900, lineHeight: 1 }}>{lines.score}</div>
            <div style={{ fontSize: 72, fontWeight: 900 }}>{lines.grade}</div>
            <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
              {view.rows.map((r, i) => (
                <div
                  key={i}
                  style={{ width: 44, height: 44, borderRadius: 22, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 900, background: r.hit ? "#34d399" : "#44403c", color: r.hit ? "#1c1917" : "#a8a29e" }}
                >
                  {r.hit ? "✓" : String(i + 1)}
                </div>
              ))}
            </div>
            <div style={{ fontSize: 36, color: "#d6d3d1", marginTop: 8 }}>{lines.sub}</div>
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
