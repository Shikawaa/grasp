import { expect, test } from "@playwright/test";

for (const route of ["/onboarding", "/settings"] as const) {
  test(`${route} requires a session`, async ({ page }) => {
    await page.goto(route);
    await expect(page).toHaveURL(/\/sign-in$/);
    await expect(page.locator('input[type="email"]')).toBeVisible();
  });
}
