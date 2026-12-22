import { expect, test } from "@playwright/test";

async function playAll(page: import("@playwright/test").Page) {
  for (let i = 1; i <= 10; i++) {
    await expect(page.getByText(`${i}/10`)).toBeVisible();
    await page.getByRole("heading", { name: "이 답은 누가 했을까요?" }).locator("..").getByRole("button").first().click();
    await page.getByRole("button", { name: i === 10 ? "결과 보기" : "다음 문제" }).click();
  }
}

test("start to result in 10 questions, with source shown", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("출처:")).toBeVisible();
  await page.getByRole("button", { name: /보통/ }).click();
  await expect(page).toHaveURL(/\/play\?w=.+&s=\d+&l=normal/);
  await expect(page.getByTestId("passage")).not.toContainText(/ChatGPT|Gemini|Claude|네이버|구글/);
  await playAll(page);
  await expect(page).toHaveURL(/\/result\?.*r=[01]{10}&p=\d{10}/);
  await expect(page.getByRole("heading", { name: "문제별 돌아보기" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "AI별 성적" })).toBeVisible();
  await expect(page.getByTestId("score")).toBeVisible();
  await expect(page.getByText("출처:")).toBeVisible();
});

test("challenge link replays the same first question", async ({ page }) => {
  await page.goto("/play?w=2026-12-20&s=777&l=easy");
  const first = await page.getByTestId("passage").innerText();
  await page.goto("/play?w=2026-12-20&s=777&l=easy");
  await expect(page.getByTestId("passage")).toHaveText(first);
  await expect(page.getByRole("heading", { name: "이 답은 누가 했을까요?" }).locator("..").getByRole("button")).toHaveCount(2);
});

test("a bad quiz link goes home, a bad result link says so", async ({ page }) => {
  await page.goto("/play?s=abc&l=easy");
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/result?w=2026-12-20&s=5&l=easy&r=11");
  await expect(page.getByRole("heading", { name: "결과를 열 수 없어요" })).toBeVisible();
});

test("score card image renders", async ({ request }) => {
  const res = await request.get("/api/og?w=2026-12-20&s=5&l=easy&r=1101101110");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("image/png");
});

test("after a pick the whole explanation is on screen", async ({ page }) => {
  await page.goto("/play?w=2026-12-20&s=4242&l=hard");
  await page.getByRole("heading", { name: "이 답은 누가 했을까요?" }).locator("..").getByRole("button").first().click();
  await expect(page.getByTestId("reveal")).toBeInViewport({ ratio: 1 });
});

test("challenge button copies a link to the same quiz", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => {});
  await page.goto("/result?w=2026-12-20&s=4242&l=normal&r=1101101110");
  await page.getByRole("button", { name: /도전장/ }).click();
  await expect(page.getByTestId("copied-link")).toContainText("/play?w=2026-12-20&s=4242&l=normal");
});
