// Records a scripted playthrough of the live site on a phone-sized screen.
// Usage: npx tsx demo/record.mts  -> demo/out/raw.webm + demo/out/marks.json
import { chromium } from "@playwright/test";
import { renameSync, writeFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { buildQuiz } from "../src/lib/quiz";
import { buildMatch } from "../src/lib/match";
import type { Pool } from "../src/lib/types";
import poolJson from "../src/data/weeks/2026-12-20.json" with { type: "json" };

// Math.random is pinned to 0.5 in the page, so the start button always makes this seed.
const SEED = Math.floor(0.5 * (2 ** 31 - 1)) + 1;
const pool = poolJson as Pool;
const names = Object.fromEntries(pool.models.map((m) => [m.id, m.name]));
const quiz = buildQuiz(pool, SEED, "normal");
// which questions to answer right: first right, second wrong, 6 of 10 in total
const PLAN = [true, false, true, true, false, true, false, true, true, false];
const rounds = buildMatch(pool, SEED);
const FAVORITE = "anthropic/claude-haiku-5.5";
const matchPick = (i: number) => Math.max(0, rounds[i].options.findIndex((o) => o.modelId === FAVORITE));
const choice = (i: number) => {
  const item = quiz[i];
  const id = PLAN[i] ? item.answerModelId : item.options.find((o) => o !== item.answerModelId)!;
  return names[id];
};

const BASE = process.env.DEMO_URL ?? "https://who-said-it-two.vercel.app";
const OUT = "demo/out";
const VIEW = { width: 390, height: 844 };

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: VIEW,
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: false,
  locale: "ko-KR",
  recordVideo: { dir: OUT, size: { width: VIEW.width * 2, height: VIEW.height * 2 } },
});
await context.grantPermissions(["clipboard-read", "clipboard-write"]);
await context.addInitScript(() => {
  Math.random = () => 0.5;
});
const page = await context.newPage();
const t0 = Date.now();
const marks: Record<string, number> = {};
const mark = (name: string) => (marks[name] = (Date.now() - t0) / 1000);
const wait = (ms: number) => page.waitForTimeout(ms);
const options = () => page.getByRole("heading", { name: "이 답은 누가 했을까요?" }).locator("..").getByRole("button");

// passed as a string: tsx injects helpers (__name) into inner functions that the page does not have
const SCROLL_JS = `(([y, d]) => new Promise((done) => {
  const from = window.scrollY, start = performance.now();
  function step(now) {
    const k = Math.min(1, (now - start) / d);
    window.scrollTo(0, from + (y - from) * (1 - Math.cos(Math.PI * k)) / 2);
    if (k < 1) requestAnimationFrame(step); else done();
  }
  requestAnimationFrame(step);
}))`;

async function smoothScroll(to: number, ms = 900) {
  await page.evaluate(`${SCROLL_JS}([${to}, ${ms}])`);
}

await page.goto(BASE);
await page.waitForLoadState("networkidle");
mark("start");
await wait(3500);

// 1) find my AI
await page.getByRole("button", { name: /나랑 맞는 AI 찾기/ }).click();
await page.waitForURL(/\/match/);
await wait(600);
mark("match");
await wait(2000);
await smoothScroll(260, 1800);
await wait(1200);
await page.getByRole("button", { name: "펼쳐 보기" }).first().click();
await wait(2200);
await page.getByRole("button", { name: `${"ABC"[matchPick(0)]} 답이 좋아요` }).click();
await wait(900);
await wait(1500);
await smoothScroll(300, 1500);
await wait(800);
await page.getByRole("button", { name: `${"ABC"[matchPick(1)]} 답이 좋아요` }).click();
await wait(900);
mark("fast");
for (let i = 2; i < 8; i++) {
  await wait(500);
  await page.getByRole("button", { name: `${"ABC"[matchPick(i)]} 답이 좋아요` }).click();
  await wait(600);
}
await page.waitForURL(/\/match\/result/);
await page.waitForLoadState("networkidle");
mark("result");
await wait(4500);
await smoothScroll(420, 1500);
await wait(1500);
await page.getByRole("button", { name: /AI 취향 궁합 보기/ }).click();
mark("share");
await wait(2500);

// a friend opens the link and picks (6 of 8 the same)
const link = (await page.getByTestId("copied-link").getByRole("link").getAttribute("href")) ?? "";
await page.goto(link);
await page.waitForLoadState("networkidle");
mark("friend");
await wait(2500);
for (let i = 0; i < 8; i++) {
  const k = i === 2 || i === 5 ? (matchPick(i) + 1) % 3 : matchPick(i);
  await page.getByRole("button", { name: `${"ABC"[k]} 답이 좋아요` }).click();
  await wait(650);
}
await page.waitForURL(/\/match\/result/);
await page.waitForLoadState("networkidle");
mark("friendResult");
await wait(5000);

// 2) the quiz
await page.goto(BASE);
await page.waitForLoadState("networkidle");
await smoothScroll(330, 900);
mark("quiz");
await wait(1200);
await page.getByRole("button", { name: /보통/ }).click();
await page.waitForURL(/\/play/);
await wait(1500);
await smoothScroll(400, 1800);
await wait(800);
await options().filter({ hasText: choice(0) }).first().click();
await wait(4000);
mark("end");

await context.close();
await browser.close();

const video = readdirSync(OUT).find((f) => f.endsWith(".webm") && f !== "raw.webm");
if (!video) throw new Error("no video recorded");
renameSync(path.join(OUT, video), path.join(OUT, "raw.webm"));
writeFileSync(path.join(OUT, "marks.json"), JSON.stringify(marks, null, 2));
console.log(marks);
