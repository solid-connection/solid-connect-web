import { apiURL, expect, login, test } from "./fixtures/test";

test("보호 주소는 첫 응답부터 로그인으로 이동하고 쿼리를 복원한다", async ({ page, request }) => {
  const destination = "/my?tab=profile";
  const response = await request.get(destination, { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(new URL(response.headers().location, response.url()).searchParams.get("redirect")).toBe(destination);
  await page.goto(destination);
  await page.getByPlaceholder("이메일", { exact: true }).fill("student@example.test");
  await page.getByPlaceholder("비밀번호", { exact: true }).fill("LocalTest123!");
  await page.getByRole("button", { name: "로그인", exact: true }).click();
  await expect(page).toHaveURL(destination);
  await expect(page.getByText(/테스트 학생/).first()).toBeVisible();
  expect(await page.evaluate(() => document.cookie)).not.toContain("fixture-active");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByText(/테스트 학생/).first()).toBeVisible();
  const guestPage = await page.request.get("/login?redirect=%2Fmy", { maxRedirects: 0 });
  expect(guestPage.status()).toBe(307);
  expect(new URL(guestPage.headers().location, guestPage.url()).pathname).toBe("/my");
});

test("세션 확인의 일시 장애는 주소를 유지하고 재시도하면 복구된다", async ({ page, request }) => {
  await login(page);
  await request.post(apiURL + "/__control", { data: { reissueStatus: 503 } });
  await page.goto("/my");
  await expect(page.getByRole("button", { name: "다시 확인" })).toBeVisible();
  await expect(page).toHaveURL("/my");
  await request.post(apiURL + "/__control", { data: { reissueStatus: 200 } });
  await page.getByRole("button", { name: "다시 확인" }).click();
  await expect(page.getByText(/테스트 학생/).first()).toBeVisible();
});

test("폐기된 쿠키는 로그인 화면에 머물고 공개 페이지를 계속 볼 수 있다", async ({ page, request }) => {
  await login(page);
  await request.post(apiURL + "/__control", { data: { reissueStatus: 401 } });
  await page.goto("/my");
  await expect(page.getByPlaceholder("이메일", { exact: true })).toBeVisible();
  expect(new URL(page.url()).searchParams.get("redirect")).toBe("/my");
  await page.reload();
  await expect(page.getByPlaceholder("이메일", { exact: true })).toBeVisible();
  await page.goto("/community/FREE");
  await expect(page.getByText("교환학생 준비 질문", { exact: true })).toBeVisible();
});

test("정상 쿠키라도 API가 재시도까지 거절하면 로그인 화면에서 멈춘다", async ({ page, request }) => {
  await login(page);
  await request.post(apiURL + "/__control", { data: { profileStatus: 401 } });
  await page.goto("/my");
  await expect(page.getByPlaceholder("이메일", { exact: true })).toBeVisible();
  expect(new URL(page.url()).searchParams.get("reauth")).toBe("1");
  await page.reload();
  await expect(page.getByPlaceholder("이메일", { exact: true })).toBeVisible();
});

test("로그아웃하면 다른 탭에서 열어둔 보호 페이지도 닫힌다", async ({ page, context }) => {
  await login(page);
  await page.goto("/my");
  const other = await context.newPage();
  try {
    await other.goto("/my");
    await expect(other.getByText(/테스트 학생/).first()).toBeVisible();
    await page.getByRole("button", { name: "로그아웃", exact: true }).click();
    await expect(other.getByPlaceholder("이메일", { exact: true })).toBeVisible();
  } finally {
    await other.close();
  }
});

test("카카오 기존 회원은 원래 화면으로 돌아가고 Apple 신규 회원은 가입 뒤의 목적지를 유지한다", async ({ page }) => {
  await page.goto("/login/apple/callback?code=new-member&redirect=%2Fmy");
  await expect(page).toHaveURL(/\/sign-up\?/);
  expect(new URL(page.url()).searchParams.get("redirect")).toBe("/my");
  await page.goto("/login/kakao/callback?code=existing-member&state=%2Fmy");
  await expect(page).toHaveURL("/my");
  await expect(page.getByText(/테스트 학생/).first()).toBeVisible();
});

test("공개 대학 상세에서 관심학교를 누르면 로그인 후 같은 학교로 돌아와 등록하고 해제할 수 있다", async ({
  page,
  request,
}) => {
  const destination = "/university/inha/1?from=search";
  const direct = await request.get("http://127.0.0.1:43182/login?redirect=%2Fmy", { maxRedirects: 0 });
  expect(direct.status()).toBe(307);
  expect(new URL(direct.headers().location).origin).toBe("http://127.0.0.1:43181");
  expect(new URL(direct.headers().location).searchParams.get("redirect")).toBe("/my");
  await page.goto(destination);
  const favorite = page.getByRole("button", { name: "관심학교", exact: true });
  await favorite.click();
  await expect(page.getByPlaceholder("이메일", { exact: true })).toBeVisible();
  expect(new URL(page.url()).searchParams.get("redirect")).toBe(destination);
  await page.getByPlaceholder("이메일", { exact: true }).fill("student@example.test");
  await page.getByPlaceholder("비밀번호", { exact: true }).fill("LocalTest123!");
  await page.getByRole("button", { name: "로그인", exact: true }).click();
  await expect(page).toHaveURL(destination);
  await expect(favorite).toHaveCount(1);
  await favorite.click();
  await expect(favorite).toHaveAttribute("aria-pressed", "true");
  await favorite.click();
  await expect(favorite).toHaveAttribute("aria-pressed", "false");
});

test("비밀번호를 변경하면 서버 세션을 종료하고 다시 로그인할 수 있다", async ({ page }) => {
  await login(page);
  await page.goto("/my/password");
  await page.getByPlaceholder("8자리 이상 입력해주세요").fill("LocalTest123!");
  await page.getByRole("button", { name: "확인", exact: true }).click();
  await page.getByPlaceholder("영문, 숫자, 특수문자 조합 8자 이상").fill("ChangedTest321!");
  await page.getByPlaceholder("비밀번호 확인", { exact: true }).fill("ChangedTest321!");
  await page.getByRole("button", { name: "변경하기", exact: true }).click();
  await expect(page.getByPlaceholder("이메일", { exact: true })).toBeVisible();
  expect((await page.context().cookies()).some(({ name }) => name === "refreshToken")).toBe(false);
  await page.goto("/my");
  await page.getByPlaceholder("이메일", { exact: true }).fill("student@example.test");
  await page.getByPlaceholder("비밀번호", { exact: true }).fill("ChangedTest321!");
  await page.getByRole("button", { name: "로그인", exact: true }).click();
  await expect(page).toHaveURL("/my");
  await expect(page.getByText(/테스트 학생/).first()).toBeVisible();
});

test("대학 상세에서 세션을 복구하는 동안 중복 클릭을 막고 관심 목록 조회가 실패하면 변경을 보류한다", async ({
  page,
  request,
}) => {
  const loginResponse = await page.request.post("/api/session/email/sign-in", {
    data: { email: "student@example.test", password: "LocalTest123!" },
  });
  expect(loginResponse.ok()).toBe(true);
  let restores = 0;
  let releaseRefresh!: () => void;
  const refresh = new Promise<void>((resolve) => {
    releaseRefresh = resolve;
  });
  await page.route("**/api/session/restore", async (route) => {
    if (++restores === 1) return route.fulfill({ status: 503 });
    await refresh;
    await route.continue();
  });
  let failList = true;
  await page.route("**/univ-apply-infos/like", async (route) => {
    if (failList) return route.fulfill({ status: 503, json: { message: "관심학교 조회 실패" } });
    await route.continue();
  });
  await page.goto("/university/inha/1");
  const favorite = page.getByRole("button", { name: "관심학교", exact: true });
  await favorite.click();
  await expect(favorite).toBeDisabled();
  releaseRefresh();
  await expect(favorite).toBeEnabled();
  await expect(page).toHaveURL("/university/inha/1");
  expect((await (await request.get(apiURL + "/__state")).json()).favoriteIds).toEqual([]);
  failList = false;
  await favorite.click();
  await expect(favorite).toHaveAttribute("aria-pressed", "true");
});
