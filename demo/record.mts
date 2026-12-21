// Records a scripted playthrough of the live site on a phone-sized screen.
// Usage: npx tsx demo/record.mts  -> demo/out/raw.webm + demo/out/marks.json
import { chromium } from "@playwright/test";
import { renameSync, writeFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { buildQuiz } from "../src/lib/quiz";
import type { Pool } from "../src/lib/types";
import poolJson from "../src/data/weeks/2026-12-20.json" with { type: "json" };

// Math.random is pinned to 0.5 in the page, so the start button always makes this seed.
const SEED = Math.floor(0.5 * (2 ** 31 - 1)) + 1;
const pool = poolJson as Pool;
const names = Object.fromEntries(pool.models.map((m) => [m.id, m.name]));
const quiz = buildQuiz(pool, SEED, "normal");
// which questions to answer right: first right, second wrong, 6 of 10 in total
const PLAN = [true, false, true, true, false, true, false, true, true, false];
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

mark("level");
await page.getByRole("button", { name: /보통/ }).click();
await page.waitForURL(/\/play/);
await wait(800);
mark("q1");
await wait(1500);
await smoothScroll(400, 2200);
await wait(1800);

// pick the option whose name is most likely; we cannot know, so take the first
mark("pick1");
await options().filter({ hasText: choice(0) }).first().click();
await wait(700);
mark("reveal1");
await wait(4500);

await page.getByRole("button", { name: "다음 문제" }).click();
await wait(600);
mark("q2");
await wait(1200);
await smoothScroll(500, 1500);
await wait(600);
await options().filter({ hasText: choice(1) }).first().click();
await wait(700);
mark("reveal2");
await wait(3200);

// the rest quickly
mark("fast");
for (let i = 3; i <= 10; i++) {
  await page.getByRole("button", { name: i === 3 ? "다음 문제" : "다음 문제" }).click();
  await wait(350);
  await options().filter({ hasText: choice(i - 1) }).first().click();
  await wait(450);
}
await page.getByRole("button", { name: "결과 보기" }).click();
await page.waitForURL(/\/result/);
await page.waitForLoadState("networkidle");
mark("result");
await wait(3500);
await smoothScroll(330, 1500);
mark("insight");
await wait(2500);

await page.getByRole("button", { name: /도전장/ }).click();
mark("challenge");
await wait(2500);

await smoothScroll(1200, 2500);
mark("review");
await wait(3000);
mark("end");

await context.close();
await browser.close();

const video = readdirSync(OUT).find((f) => f.endsWith(".webm") && f !== "raw.webm");
if (!video) throw new Error("no video recorded");
renameSync(path.join(OUT, video), path.join(OUT, "raw.webm"));
writeFileSync(path.join(OUT, "marks.json"), JSON.stringify(marks, null, 2));
console.log(marks);
