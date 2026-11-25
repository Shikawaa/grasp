import { expect, test } from "@playwright/test";

const themeId = "00000000-0000-4000-8000-000000000001";

for (const route of ["/onboarding", "/settings", "/themes/new", `/themes/${themeId}/prepare`, `/lessons/${themeId}`] as const) {
  test(`${route} requires a session`, async ({ page }) => {
    await page.goto(route);
    await expect(page).toHaveURL(/\/sign-in$/);
    await expect(page.locator('input[type="email"]')).toBeVisible();
  });
}

test("the proposal and generation APIs reject anonymous requests", async ({ request }) => {
  expect((await request.post("/api/proposals", { data: { refreshBatchId: null } })).status()).toBe(401);
  expect((await request.post(`/api/themes/${themeId}/generate`, { data: { retry: true } })).status()).toBe(401);
});

test("the generation cron requires its configured secret", async ({ request }) => {
  expect((await request.get("/api/cron/generation")).status()).toBe(401);
});
