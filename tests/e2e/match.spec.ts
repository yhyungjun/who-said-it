import { expect, test, type Page } from "@playwright/test";

async function pickEight(page: Page, offset = 0) {
  for (let i = 1; i <= 8; i++) {
    await expect(page.getByLabel("진행")).toHaveText(`${i}/8`);
    await expect(page.getByTestId("match-option")).toHaveCount(3);
    await expect(page.getByTestId("match-option").first()).not.toContainText(/ChatGPT|Claude|Gemini/);
    await page.getByRole("button", { name: `${"ABC"[(i + offset) % 3]} 답이 좋아요` }).click();
  }
  await expect(page).toHaveURL(/\/match\/result\?.*p=[0-2]{8}/);
}

test("find my AI: type, single match, cards, then a friend compares", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByRole("button", { name: /나랑 맞는 AI 찾기/ }).click();
  await expect(page).toHaveURL(/\/match\?/);
  await pickEight(page);

  await expect(page.getByTestId("taste")).not.toBeEmpty();
  await expect(page.getByTestId("best-match")).not.toHaveText(/·/);
  await expect(page.getByText("잘 맞는 유형")).toBeVisible();
  await expect(page.getByTestId("friend-card")).toHaveCount(0);
  for (const name of ["결과 카드 저장", "인스타 스토리용 이미지 저장"]) {
    const res = await page.request.get((await page.getByRole("link", { name }).getAttribute("href")) ?? "");
    expect(res.headers()["content-type"]).toContain("image/png");
  }

  await page.getByRole("button", { name: /AI 취향 궁합 보기/ }).click();
  const link = (await page.getByTestId("copied-link").getByRole("link").getAttribute("href")) ?? "";
  expect(link).toMatch(/\/match\?.*f=[0-2]{8}/);

  await page.goto(link);
  await expect(page.getByTestId("friend-banner")).toBeVisible();
  await pickEight(page, 1);
  await expect(page.getByTestId("friend-card")).toContainText("%");
  await expect(page.getByTestId("friend-card")).toContainText("같은 답");
});

test("bad match result link says so and offers a new game", async ({ page }) => {
  await page.goto("/match/result?s=5&p=999");
  await expect(page.getByRole("heading", { name: "결과를 열 수 없어요" })).toBeVisible();
  await page.getByRole("link", { name: "이번 주 문제로 하기" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("a failed image says so instead of saving a broken file", async ({ page }) => {
  await page.goto("/match/result?w=2026-12-20&s=5&p=01201201");
  await page.route("**/api/og-match**", (route) => route.fulfill({ status: 500, body: "no" }));
  await page.getByRole("link", { name: "결과 카드 저장" }).click();
  await expect(page.getByRole("link", { name: "저장 실패, 다시 시도" })).toBeVisible();
});
