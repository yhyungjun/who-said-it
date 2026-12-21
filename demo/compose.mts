// Turns demo/out/raw.webm into a 1920x1080 demo video with a phone frame and captions.
// Usage: npx tsx demo/compose.mts  -> demo/out/who-said-it-demo.mp4
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

const OUT = "demo/out";
const W = 1920, H = 1080;
const PHONE = { x: 230, y: 40, w: 462, h: 1000 }; // 390x844 screen scaled to 1000px tall
const BG = "#f5f5f4";
const OUTRO_SECONDS = 5;
const marks = JSON.parse(readFileSync(path.join(OUT, "marks.json"), "utf8")) as Record<string, number>;
const TRIM = marks.start; // drop the blank page before the site loads

type Caption = { from: string; to: string; step?: string; title: string; sub?: string };
const CAPTIONS: Caption[] = [
  { from: "start", to: "level", title: "누가 한 말일까?", sub: "AI 6곳 중 누가 한 말인지 맞히는 게임" },
  { from: "level", to: "pick1", step: "1", title: "AI의 실제 대답을 읽고", sub: "GenRank.com이 매주 측정해 공개한 답변 원문\nAI 이름은 ■■로 가렸어요" },
  { from: "pick1", to: "q2", step: "2", title: "누가 했는지 고르면", sub: "정답과 함께, 같은 질문에\nAI마다 1위로 꼽은 브랜드가 나와요" },
  { from: "q2", to: "fast", title: "순위가 아니라 말투를 맞혀요", sub: "말투, 서식, 인용 방식이 단서" },
  { from: "fast", to: "result", title: "10문제", sub: "쉬움 · 보통 · 어려움 3단계" },
  { from: "result", to: "challenge", step: "3", title: "결과", sub: "등급, 제일 잘 알아본 AI,\n제일 헷갈린 AI" },
  { from: "challenge", to: "review", title: "같은 10문제로 도전장", sub: "링크 하나로 친구와 점수 비교" },
  { from: "review", to: "end", title: "문제별 돌아보기", sub: "정답, 내 선택, GenRank.com 원문 링크" },
];

// fonts inlined as data URLs: pages made with setContent cannot load file:// fonts
const fontFace = (name: string, file: string) =>
  `@font-face{font-family:${name};src:url(data:font/otf;base64,${readFileSync(path.join(process.env.HOME ?? "", "Library/Fonts", file)).toString("base64")})}`;
const FONT = fontFace("P", "Pretendard-Bold.otf") + fontFace("PB", "Pretendard-Black.otf") + fontFace("PR", "Pretendard-Medium.otf");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\n/g, "<br>");

function captionHtml(c: Caption) {
  return `<html><head><style>${FONT}
  html,body{margin:0;width:${W}px;height:${H}px;background:transparent;word-break:keep-all}
  .box{position:absolute;left:820px;top:0;bottom:0;width:980px;display:flex;flex-direction:column;justify-content:center;color:#1c1917}
  .step{font:44px PB;width:84px;height:84px;border-radius:42px;background:#1c1917;color:#fafaf9;display:flex;align-items:center;justify-content:center;margin-bottom:32px}
  .title{font:96px/1.15 PB;letter-spacing:-2px}
  .sub{font:44px/1.45 PR;color:#57534e;margin-top:28px}
  </style></head><body><div class="box">
  ${c.step ? `<div class="step">${c.step}</div>` : ""}
  <div class="title">${esc(c.title)}</div>${c.sub ? `<div class="sub">${esc(c.sub)}</div>` : ""}
  </div></body></html>`;
}

const frameHtml = `<html><head><style>
html,body{margin:0;width:${W}px;height:${H}px;background:transparent;overflow:hidden}
.p{position:absolute;left:${PHONE.x - 14}px;top:${PHONE.y - 14}px;width:${PHONE.w}px;height:${PHONE.h}px;
border:14px solid #1c1917;border-radius:60px;box-shadow:0 0 0 3000px ${BG}}
.src{position:absolute;left:${PHONE.x}px;top:${PHONE.y + PHONE.h + 6}px;width:${PHONE.w}px;text-align:center;font:22px sans-serif;color:#78716c}
</style></head><body><div class="p"></div></body></html>`;

const outroHtml = `<html><head><style>${FONT}
html,body{margin:0;width:${W}px;height:${H}px;background:#1c1917;color:#fafaf9;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.t{font:120px PB;letter-spacing:-3px}.u{font:56px P;margin-top:36px;color:#34d399}
.s{font:36px PR;color:#a8a29e;margin-top:56px;line-height:1.6}
</style></head><body><div class="t">누가 한 말일까?</div><div class="u">who-said-it-two.vercel.app</div>
<div class="s">데이터 출처: GenRank.com API (2026-12-20 주 측정, 질문 165개 · 답변 963개)<br>GenRank.com 공모전 2027 개발 트랙</div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H } });
async function shot(html: string, file: string, transparent = true) {
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate("document.fonts.ready");
  await page.screenshot({ path: path.join(OUT, file), omitBackground: transparent });
}
await shot(frameHtml, "frame.png");
await shot(outroHtml, "outro.png", false);
for (const [i, c] of CAPTIONS.entries()) await shot(captionHtml(c), `cap${i}.png`);
await browser.close();

const t = (name: string) => Math.max(0, marks[name] - TRIM).toFixed(2);
const mainLen = (marks.end - TRIM).toFixed(2);
const inputs = ["-ss", TRIM.toFixed(2), "-t", mainLen, "-i", path.join(OUT, "raw.webm"), "-i", path.join(OUT, "frame.png")];
CAPTIONS.forEach((_, i) => inputs.push("-i", path.join(OUT, `cap${i}.png`)));
inputs.push("-loop", "1", "-t", String(OUTRO_SECONDS), "-i", path.join(OUT, "outro.png"));
inputs.push("-f", "lavfi", "-t", String(Number(mainLen) + OUTRO_SECONDS), "-i", "anullsrc=r=48000:cl=stereo");

const capBase = 2;
const outroIdx = capBase + CAPTIONS.length;
const audioIdx = outroIdx + 1;
let f = `color=c=${BG.slice(1)}:s=${W}x${H}:r=30:d=${mainLen}[bg];`;
f += `[0:v]crop=390:844:0:0,fps=30,scale=${PHONE.w}:${PHONE.h}:flags=lanczos,setsar=1[ph];`;
f += `[bg][ph]overlay=${PHONE.x}:${PHONE.y}:shortest=1[v0];[v0][1:v]overlay=0:0[v1];`;
let last = "v1";
CAPTIONS.forEach((c, i) => {
  const next = `c${i}`;
  f += `[${last}][${capBase + i}:v]overlay=0:0:enable='between(t,${t(c.from)},${t(c.to)})'[${next}];`;
  last = next;
});
f += `[${outroIdx}:v]fps=30,scale=${W}:${H},setsar=1,format=yuv420p[out];`;
f += `[${last}]format=yuv420p[main];[main][out]concat=n=2:v=1:a=0[v]`;

execFileSync("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", f, "-map", "[v]", "-map", `${audioIdx}:a`,
  "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", "-movflags", "+faststart",
  path.join(OUT, "who-said-it-demo.mp4")], { stdio: "inherit" });
console.log("done:", path.join(OUT, "who-said-it-demo.mp4"));
