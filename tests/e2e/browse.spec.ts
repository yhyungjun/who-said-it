import { expect, test } from "@playwright/test";

test("home leads to a question page with links to the GenRank.com page of that question", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('a[href^="https://www.genrank.com/ko-kr/q/"]')).toHaveCount(5);
  await page.locator('main a[href^="/q/"]').first().click();
  await expect(page).toHaveURL(/\/q\/.+/);
  await expect(page.getByTestId("ai-answer").first()).toContainText("출처");
  await expect(page.getByRole("link", { name: "GenRank.com에서 보기" })).toHaveAttribute("href", /genrank\.com\/ko-kr\/q\/.+/);
  await page.getByTestId("ai-answer").first().getByRole("link").click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("답변 습관");
});

test("each page has its own title, description and share image", async ({ page }) => {
  const seen = new Set<string>();
  for (const path of ["/", "/q/accommodations-best-hocance", "/ai/claude"]) {
    await page.goto(path);
    const image = (await page.locator('meta[property="og:image"]').getAttribute("content")) ?? "";
    seen.add(`${await page.title()}|${await page.locator('meta[name="description"]').getAttribute("content")}|${image}`);
    const url = new URL(image);
    const res = await page.request.get(url.pathname + url.search);
    expect(res.headers()["content-type"]).toContain("image/png");
  }
  expect(seen.size).toBe(3);
});

test("robots and sitemap are open and list every question", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Allow: /");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap.match(/\/q\/[^<]+/g)?.length).toBeGreaterThan(100);
});

test("an unknown question shows a way back", async ({ page }) => {
  await page.goto("/q/no-such-question");
  await expect(page.getByRole("heading", { name: "페이지를 찾지 못했어요" })).toBeVisible();
});
