import { expect, test } from "./fixtures/test";

test.use({ javaScriptEnabled: false });

test("홈 스크립트 실행 전에도 추천 학교를 보고 상세 페이지로 이동한다", async ({ page }) => {
  await page.goto("/");
  const popular = page.getByRole("region", { name: "실시간 인기있는 파견학교" });
  const card = popular.locator('a[href="/university/inha/1"]');
  await expect(popular.locator('a[href="/university/inha/6"]')).toHaveCount(0);
  await expect(card).toBeVisible();
  await card.click();
  await expect(page).toHaveURL("/university/inha/1");
});
