import { expect, test } from "@playwright/test";

test("find my AI: 8 picks lead to a single match, taste and share card", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /나랑 맞는 AI 찾기/ }).click();
  await expect(page).toHaveURL(/\/match\?/);
  for (let i = 1; i <= 8; i++) {
    await expect(page.getByLabel("진행")).toHaveText(`${i}/8`);
    await expect(page.getByTestId("match-option")).toHaveCount(3);
    await expect(page.getByTestId("match-option").first()).not.toContainText(/ChatGPT|Claude|Gemini/);
    await page.getByRole("button", { name: `${"ABC"[i % 3]} 답이 좋아요` }).click();
  }
  await expect(page).toHaveURL(/\/match\/result\?.*p=[0-2]{8}/);
  await expect(page.getByTestId("best-match")).not.toHaveText(/·/);
  await expect(page.getByText("내 답변 취향", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "AI별 궁합" })).toBeVisible();
  await expect(page.getByText("출처: GenRank.com").first()).toBeVisible();

  const card = await page.request.get(await page.getByRole("link", { name: "결과 카드 저장" }).getAttribute("href") ?? "");
  expect(card.headers()["content-type"]).toContain("image/png");
});

test("bad match result link goes home", async ({ page }) => {
  await page.goto("/match/result?s=5&p=999");
  await expect(page).toHaveURL(/\/$/);
});
