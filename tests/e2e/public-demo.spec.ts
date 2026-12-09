import { expect, test, type Page } from "@playwright/test";

const firstLessonFr = "Pourquoi se tester aide à retenir ?";
const firstLessonEn = "Why does testing yourself help?";

test("le trait atteint la fin du titre de la première leçon sur desktop", async ({ page, isMobile }) => {
  test.skip(isMobile, "La géométrie desktop se vérifie dans un contexte desktop.");
  await page.goto("/demo");
  for (const titleText of [firstLessonFr, firstLessonEn]) {
    const title = page.getByRole("heading", { name: titleText, exact: true });
    await expect(title).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    for (const width of [1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const gap = await title.evaluate((heading) => {
        const path = heading.nextElementSibling?.querySelector("path");
        const transform = path?.getScreenCTM();
        if (!path || !transform) throw new Error("Trait du titre introuvable");
        const end = path.getPointAtLength(path.getTotalLength()).matrixTransform(transform);
        const text = document.createRange();
        text.selectNodeContents(heading);
        return Math.abs(text.getBoundingClientRect().right - end.x);
      });
      expect(gap).toBeLessThan(2);
    }
    if (titleText === firstLessonFr) await page.getByRole("button", { name: /Afficher en anglais/ }).click();
  }
});

test("l’aperçu de partage annonce une seule image dans la langue de l’accueil", async ({ browser, baseURL, request }) => {
  for (const [locale, ogLocale] of [["fr", "fr_FR"], ["en", "en_US"]]) {
    const context = await browser.newContext({ baseURL, locale });
    try {
      const page = await context.newPage();
      await page.goto("/");

      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", ogLocale);

      const image = page.locator('meta[property="og:image"]');
      await expect(image).toHaveCount(1);
      await expect(image).toHaveAttribute("content", new RegExp(`/opengraph-image/${locale}$`));
    } finally {
      await context.close();
    }

    const response = await request.get(`/opengraph-image/${locale}`);
    await expect(response).toBeOK();
    expect(response.headers()["content-type"]).toBe("image/png");
  }
});

test("l’accueil et la connexion ouvrent la démo publique dans les deux langues", async ({ page, browserName }) => {
  const serviceRequests: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.pathname.startsWith("/api/")) serviceRequests.push(url.pathname);
  });

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByText("Sans compte · sur la mémoire · environ 3 minutes")).toBeVisible();
  await expect(page.getByRole("link", { name: "Ouvrir la démo depuis l’aperçu de leçon" }))
    .toHaveAttribute("href", "/demo");
  await expect(page.getByRole("link", { name: "Ouvrir la démo depuis la carte de révision" }))
    .toHaveAttribute("href", "/demo");
  const languageButtons = page.getByRole("group", { name: "Langue" }).getByRole("button");
  for (const button of await languageButtons.all()) {
    const bounds = await button.boundingBox();
    expect(bounds?.width).toBeGreaterThanOrEqual(44);
    expect(bounds?.height).toBeGreaterThanOrEqual(44);
  }
  await page.getByRole("link", { name: "Essayer la démo", exact: true }).click();
  await expect(page).toHaveURL(/\/demo$/);
  await expect(page).toHaveTitle("Démo sur la mémoire · Grasp");
  await expect(page.getByText("Une leçon, trois cartes. Deux autres leçons si tu veux poursuivre.")).toBeVisible();
  const title = page.getByRole("heading", { name: firstLessonFr, exact: true });
  const widths = browserName === "webkit" ? [375] : [375, 768, 1024, 1440];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await expect(title).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }

  await page.goto("/sign-in");
  await expect(page).toHaveTitle("Se connecter · Grasp");
  await expect(page.locator('input[type="email"]')).toBeVisible();
  await expect(page.getByText("Grasp est en accès privé pour l’instant.")).toBeVisible();
  await page.getByRole("button", { name: /Afficher en anglais/ }).click();
  await expect(page.getByText("Grasp is currently private.")).toBeVisible();
  await page.getByRole("link", { name: "Try the demo", exact: true }).click();
  await expect(page).toHaveURL(/\/demo$/);
  await expect(page).toHaveTitle("Memory demo · Grasp");
  await expect(page.getByRole("heading", { name: firstLessonEn })).toBeVisible();
  expect(serviceRequests).toEqual([]);
});

test("la langue change en conservant le passage, la correction et le brouillon", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/demo");
  const language = page.locator("html");
  const card = page.locator("[data-card-series]");
  const question = card.getByRole("heading", { level: 1 });
  const correction = card.locator('[aria-live="polite"]');

  const sources = page.locator("[data-read-book] details");
  await sources.locator("summary").click();
  await expect(sources.getByRole("link", { name: /Roediger & Karpicke/ })).toHaveAttribute("href", /doi\.org/);
  await expect(sources.getByText(/© Association for Psychological Science/)).toBeVisible();
  const read = page.getByRole("button", { name: "J’ai lu", exact: true });
  await read.focus();
  await page.keyboard.press("Enter");
  await expect(question).toBeFocused();
  await page.keyboard.press("1");
  await expect(correction).toContainText("Presque.");
  await expect(page.getByRole("button", { name: "Revoir le passage" })).toBeFocused();
  await page.keyboard.press("Enter");

  const passage = page.locator("#recall-delays");
  await expect(passage).toBeFocused();
  await page.getByRole("button", { name: /Afficher en anglais/ }).click();
  await expect(language).toHaveAttribute("lang", "en");
  await expect(passage).toContainText("The researchers then asked");
  await page.getByRole("button", { name: "Back to the card" }).click();
  await expect(question).toBeFocused();
  await expect(correction).toContainText("Almost.");
  const wrongChoice = card.locator('[data-answer="wrong"]');
  await expect(wrongChoice).toContainText("Rereading the whole text");
  await expect(wrongChoice).toHaveAccessibleDescription("Selected answer, incorrect");
  await expect(card.locator('[data-answer="correct"]')).toHaveAccessibleDescription("Correct answer");
  await expect(wrongChoice).toHaveAttribute("tabindex", "-1");
  await wrongChoice.focus();
  await page.keyboard.press("Enter");
  await expect(correction).toContainText("Almost.");
  await card.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(question).toHaveText("Complete the sentence.");
  await expect(card.locator("[data-card-motion]")).toHaveCount(0);

  const field = card.getByRole("textbox");
  await field.fill("mé");
  await page.getByRole("button", { name: /Display in French/ }).click();
  await expect(language).toHaveAttribute("lang", "fr");
  await expect(question).toHaveText("Complète la phrase.");
  await expect(field).toHaveValue("mé");

  await field.fill("mémoire");
  await page.getByRole("button", { name: /Afficher en anglais/ }).click();
  await expect(field).toHaveValue("mémoire");
  await field.press("Enter");
  await expect(correction).toContainText("Nicely done.");
  await page.getByRole("button", { name: /Display in French/ }).click();
  await card.getByRole("button", { name: /Carte 1/ }).click();
  await expect(correction).toContainText("Presque.");

  await card.getByRole("button", { name: /Carte 3/ }).click();
  await expect(question).toBeFocused();
  await page.keyboard.press("f");
  await expect(correction).toContainText("Maintenant, pourquoi");
  await page.getByRole("button", { name: /Afficher en anglais/ }).click();
  await expect(language).toHaveAttribute("lang", "en");
  await expect(correction).toContainText("Now, why");
  await expect(card.getByRole("button", { name: "False", exact: true })).toHaveAttribute("aria-disabled", "true");
});

async function completeEnglishLesson(page: Page, choice: string, binary: string, reason: string, hasBlank = false) {
  const card = page.locator("[data-card-series]");
  const question = card.getByRole("heading", { level: 1 });
  const next = card.getByRole("button", { name: "Continue", exact: true });
  await page.getByRole("button", { name: "I’ve read it" }).click();
  await expect(question).toBeFocused();
  await page.keyboard.press(choice);
  await next.click();
  if (hasBlank) {
    const field = card.getByRole("textbox");
    await field.fill("memory");
    await field.press("Enter");
    await next.click();
  }
  await expect(question).toBeFocused();
  await page.keyboard.press(binary);
  await expect(card.getByText("Why?", { exact: true })).toBeVisible();
  await page.keyboard.press(reason);
  await expect(card.locator('[aria-live="polite"]')).toContainText("Nicely done.");
  await card.getByRole("button", { name: "Finish the lesson" }).click();
}

test("la première leçon suffit et les deux suivantes restent facultatives", async ({ page }) => {
  await page.goto("/demo");
  await page.getByRole("button", { name: /Afficher en anglais/ }).click();
  const firstLesson = page.getByRole("heading", { name: firstLessonEn });
  const finishDemo = page.getByRole("button", { name: "Finish the demo", exact: true });
  const secondLesson = page.getByRole("button", { name: "Read lesson 2", exact: true });
  const thirdLesson = page.getByRole("button", { name: "Read lesson 3", exact: true });
  const ending = page.getByRole("heading", { name: "That’s Grasp.", exact: true });

  await expect(firstLesson).toBeVisible();
  await completeEnglishLesson(page, "2", "f", "3", true);
  await expect(finishDemo).toBeVisible();
  await expect(secondLesson).toBeVisible();
  await finishDemo.click();
  await expect(ending).toBeFocused();
  await expect(page.getByRole("link", { name: "Portfolio" })).toBeVisible();
  await expect(page.getByRole("link", { name: "LinkedIn" })).toBeVisible();
  await page.getByRole("button", { name: /Display in French/ }).click();
  await expect(page.getByRole("heading", { name: "C’est Grasp.", exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Afficher en anglais/ }).click();
  await expect(ending).toBeVisible();

  await page.getByRole("button", { name: "Start over", exact: true }).click();
  await expect(firstLesson).toBeFocused();
  await completeEnglishLesson(page, "2", "f", "3", true);
  await secondLesson.click();
  await expect(page.getByText("Lesson 2 of 3", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "What can a mistake teach you?" })).toBeFocused();
  await completeEnglishLesson(page, "3", "f", "1");
  await expect(finishDemo).toBeVisible();
  await thirdLesson.click();
  await expect(page.getByText("Lesson 3 of 3", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "When to open the notebook again" })).toBeFocused();
  await completeEnglishLesson(page, "4", "t", "2");
  await expect(ending).toBeFocused();
  await expect(thirdLesson).toHaveCount(0);
  await page.getByRole("link", { name: "Back to the homepage" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("link", { name: "Try the demo", exact: true })).toBeVisible();
});
