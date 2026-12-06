import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const preview = "/preview-memory";
const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

test("l’essai court garde le détail des réponses au retour du passage", async ({ page, browserName }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(preview);
  const book = page.locator("[data-read-book]");
  const title = page.getByRole("heading", { name: /Pourquoi se tester aide à retenir/ });
  const read = page.getByRole("button", { name: "J’ai lu", exact: true });
  const review = page.getByRole("button", { name: "Revoir le passage", exact: true });
  const back = page.getByRole("button", { name: "Revenir à la carte", exact: true });
  const card = page.locator("[data-card-series]");
  const question = card.getByRole("heading", { level: 1 });
  const correction = card.locator('[aria-live="polite"]');
  const next = page.getByRole("button", { name: "Continuer", exact: true });
  const sources = book.locator("details");
  const source = sources.getByRole("link", { name: /Roediger & Karpicke/ });
  const desk = page.getByRole("main");

  await expect(title).toBeVisible();
  await expect(desk).toHaveCSS("background-image", /radial-gradient/);
  await expect(book.locator("article:visible")).toHaveCount(1);
  await expect(source).toBeHidden();
  await sources.locator("summary").click();
  await expect(source).toHaveAttribute("href", /doi\.org/);
  await read.focus();
  await page.keyboard.press("Enter");
  await expect(book).toHaveAttribute("data-phase", "recall");
  await expect(question).toBeFocused();
  await expect(question).toBeInViewport();
  await expect(page.locator("#recall-delays")).toHaveCount(0);
  await expect(sources).toHaveCount(0);
  await expect(card.locator("[data-card-stage] article")).toBeVisible();
  await expect(card.getByRole("navigation", { name: "Dans cette série" })).toBeVisible();
  await expect(next).toHaveCount(0);
  await expect(review).toHaveCount(0);

  await page.keyboard.press("1");
  await expect(correction).toContainText("Presque.");
  const firstTab = card.getByRole("button", { name: /Carte 1/ });
  await expect(firstTab).toHaveAttribute("data-card-result", "wrong");
  await expect(firstTab).toHaveAccessibleName(/Réponse incorrecte/);
  await expect(card.locator('[data-answer="wrong"]')).toContainText("Relire tout le texte");
  await expect(card.locator('[data-answer="correct"]')).toContainText("Fermer le texte");
  await expect(review).toBeFocused();
  await expect(page.getByText("Glisse vers la gauche", { exact: false })).toHaveCount(0);
  await page.keyboard.press("Enter");
  await expect(page.locator("#recall-delays")).toBeFocused();
  await expect(desk).toHaveCSS("background-image", /radial-gradient/);
  await expect(page.locator("#recall-delays")).toBeInViewport();
  await expect(back).toBeInViewport();
  await expect(page.locator("#recall-familiarity")).toHaveCount(0);
  await expect(source).toBeHidden();
  await expect(card).toBeHidden();
  const tabKey = browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab";
  await page.keyboard.press(tabKey);
  await expect(sources.locator("summary")).toBeFocused();
  await page.keyboard.press(tabKey);
  await expect(back).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(question).toBeFocused();
  await expect(correction).toContainText("Presque.");
  await expect(card.locator('[data-answer="wrong"]')).toContainText("Relire tout le texte");
  await next.click();

  await expect(question).toHaveText("Complète la phrase.");
  await expect(card.locator("[data-card-motion]")).toHaveCount(0);
  await expect(question).toBeFocused();
  const field = card.getByRole("textbox");
  await field.fill("MEMOIRE");
  await field.press("Enter");
  await expect(correction).toContainText("Bien vu.");
  await review.click();
  await expect(page.locator("#recall-try")).toBeFocused();
  await back.click();
  await expect(correction).toContainText("Bien vu.");
  await expect(card.getByText("mémoire", { exact: true })).toBeVisible();
  await next.click();

  await expect(question).toContainText("Se sentir sûr de soi");
  await expect(card.locator("[data-card-motion]")).toHaveCount(0);
  await expect(question).toBeFocused();
  await expect(card.locator("legend")).toHaveCount(0);
  await expect(card.locator("[data-card-stage]").getByRole("button")).toHaveCount(2);
  const line = await question.evaluate((heading) => Number.parseFloat(getComputedStyle(heading).lineHeight));
  await expect.poll(() => question.evaluate((heading) => [
    heading.getBoundingClientRect().top - heading.previousElementSibling!.getBoundingClientRect().bottom,
    heading.nextElementSibling!.getBoundingClientRect().top - heading.getBoundingClientRect().bottom,
  ])).toEqual([line, 0]);
  await page.keyboard.press("f");
  await expect(card.locator("legend")).toHaveText(/Pourquoi/);
  const lastTab = card.getByRole("button", { name: /Carte 3/ });
  await expect(lastTab).not.toHaveAttribute("data-card-result");
  await expect(card.locator("fieldset button").first()).toBeFocused();
  const reasonGap = await card.locator("legend").evaluate((legend) => {
    const binary = legend.closest("fieldset")!.previousElementSibling!;
    return legend.getBoundingClientRect().top - binary.getBoundingClientRect().bottom;
  });
  expect(reasonGap).toBeCloseTo(line);
  await expect(correction).toContainText("Maintenant, pourquoi");
  await review.click();
  await expect(page.locator("#recall-confidence")).toBeFocused();
  await back.click();
  await expect(correction).toContainText("Maintenant, pourquoi");
  await expect(card.getByRole("button", { name: "Faux", exact: true })).toHaveAttribute("aria-disabled", "true");
  await page.keyboard.press("3");
  await expect(correction).toContainText("Bien vu.");
  await expect(lastTab).toHaveAttribute("data-card-result", "correct");
  await review.click();
  await back.click();
  await expect(correction).toContainText("Bien vu.");
  await expect(card.locator('[data-answer="correct"]').last()).toContainText("mesurent deux choses");
  await page.getByRole("button", { name: "Terminer la leçon" }).click();

  await expect(page.getByRole("heading", { name: "Essai terminé" })).toBeFocused();
  await expect(desk).toHaveCSS("background-image", /radial-gradient/);
  await expect(page.getByRole("button", { name: "Lire la leçon suivante" })).toBeVisible();
  await page.getByRole("button", { name: "Recommencer le parcours" }).click();
  await expect(title).toBeFocused();
  await expect(read).toBeVisible();
  await read.click();
  await expect(correction).toBeEmpty();
  await expect(card.getByRole("button", { name: /Carte 1/ })).toHaveAttribute("aria-current", "step");
});

test("les intercalaires conservent les réponses et le brouillon à 440 px", async ({ page }) => {
  await page.setViewportSize({ width: 440, height: 956 });
  await page.goto(preview);
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole("button", { name: "J’ai lu" }).click();
  const series = page.locator("[data-card-series]");
  const stage = series.locator("[data-card-stage]");
  const heading = stage.getByRole("heading", { level: 1 });
  const index = series.getByRole("navigation", { name: "Dans cette série" });
  const first = index.getByRole("button", { name: /Carte 1/ });
  const second = index.getByRole("button", { name: /Carte 2/ });
  const third = index.getByRole("button", { name: /Carte 3/ });

  await expect(heading).toBeFocused();
  expect(await stage.evaluate((element) => getComputedStyle(element, "::before").blockSize)).toBe("120px");
  await second.click();
  const field = stage.getByRole("textbox");
  await field.fill("mé");
  await expect(field).toBeFocused();
  await third.click();
  await expect(third).toHaveAttribute("aria-current", "step");
  await expect(heading).toContainText("Se sentir sûr de soi");
  await expect(heading).toBeFocused();
  await page.keyboard.press("f");
  await expect(stage.locator("fieldset button").first()).toBeFocused();
  await page.keyboard.press("3");
  await expect(third).toHaveAttribute("data-card-result", "correct");
  await expect(stage.getByRole("button", { name: "Terminer la leçon" })).toHaveCount(0);
  await stage.getByRole("button", { name: "Continuer", exact: true }).click();

  await expect(first).toHaveAttribute("aria-current", "step");
  await heading.press("2");
  await expect(first).toHaveAttribute("data-card-result", "correct");
  await second.click();
  await expect(field).toHaveValue("mé");
  await field.fill("mémoire");
  await field.press("Enter");
  await third.click();
  await expect(stage.locator('[aria-live="polite"]')).toContainText("Bien vu.");
  await stage.getByRole("button", { name: "Terminer la leçon" }).click();
  await expect(page.getByRole("heading", { name: "Essai terminé" })).toBeVisible();
});

test("les intercalaires ajustent la hauteur de la pile dans les deux sens", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(preview);
  await page.getByRole("button", { name: "J’ai lu" }).click();
  const stage = page.locator("[data-card-stage]");
  const index = page.getByRole("navigation", { name: "Dans cette série" });
  const heading = stage.getByRole("heading", { level: 1 });
  await expect(heading).toBeFocused();
  expect(await page.getByRole("main").evaluate((main) => getComputedStyle(main).backgroundImage))
    .toContain("radial-gradient");
  const paper = await stage.boundingBox();
  const tabs = await index.boundingBox();
  expect(tabs!.y).toBeGreaterThan(paper!.y + paper!.height);
  expect(await stage.evaluate((element) => getComputedStyle(element, "::before").content)).toBe("none");

  for (const [label, direction, resize] of [
    [/Carte 2/, "forward", "shrink"], [/Carte 1/, "backward", "grow"],
  ] as const) {
    const tab = index.getByRole("button", { name: label });
    await tab.click();
    await expect(stage.locator(`[data-card-direction="${direction}"]`)).toHaveCount(1);
    await expect(stage).toHaveAttribute("data-card-resize", resize);
    const height = await stage.locator("[data-card-under] article").evaluate((article) =>
      Number.parseFloat(getComputedStyle(article).blockSize));
    await expect(tab).toHaveAttribute("aria-current", "step");
    await expect(heading).toBeFocused();
    expect(await stage.evaluate((element) => element.getBoundingClientRect().height)).toBeCloseTo(height);
  }
});

test("l’aperçu anglais se poursuit jusqu’à une fin explicite et repart de la première leçon", async ({ page }) => {
  await page.goto(`${preview}?lang=en`);
  await expect(page.getByRole("main")).toHaveAttribute("lang", "en");
  const card = page.locator("[data-card-series]");
  const heading = card.getByRole("heading", { level: 1 });

  for (const [lesson, choice, binary, reason] of [
    ["Why does testing yourself help?", "2", "f", "3"],
    ["What can a mistake teach you?", "3", "f", "1"],
    ["When to open the notebook again", "4", "t", "2"],
  ]) {
    await expect(page.getByRole("heading", { name: lesson, exact: true })).toBeVisible();
    await page.getByRole("button", { name: "I’ve read it" }).click();
    await expect(heading).toBeFocused();
    await page.keyboard.press(choice);
    await page.getByRole("button", { name: "Continue", exact: true }).click();

    if (lesson.startsWith("Why")) {
      const field = card.getByRole("textbox");
      await field.fill("guess");
      await field.press("Enter");
      await expect(card.getByText("guess", { exact: true })).toBeVisible();
      await page.getByRole("button", { name: "Revisit the passage" }).click();
      await page.getByRole("button", { name: "Back to the card" }).click();
      await expect(card.getByText("guess", { exact: true })).toBeVisible();
      await page.getByRole("button", { name: "Continue", exact: true }).click();
    }

    await expect(heading).toBeFocused();
    await expect(card.locator("[data-card-motion]")).toHaveCount(0);
    await page.keyboard.press(binary);
    await expect(card.locator('[aria-live="polite"]')).toContainText("Now, why");
    await page.keyboard.press(reason);
    await expect(card.locator('[aria-live="polite"]')).toContainText("Nicely done.");
    await page.getByRole("button", { name: "Finish the lesson" }).click();
    const next = page.getByRole("button", { name: "Read the next lesson" });
    if (!lesson.startsWith("When")) await next.click();
    else await expect(next).toHaveCount(0);
  }

  await expect(page.getByRole("heading", { name: "Journey complete" })).toBeFocused();
  await page.getByRole("button", { name: "Restart the journey" }).click();
  await expect(page.getByRole("heading", { name: "Why does testing yourself help?" })).toBeFocused();
});

for (const width of [375, 440, 768, 1024, 1440]) {
  test(`le carnet reste lisible et le passage animé fonctionne à ${width} px`, async ({ page, browserName }) => {
    test.skip(browserName === "webkit" && width !== 375, "WebKit mobile à 375 px");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize({ width, height: 900 });
    await page.goto(preview);
    await page.evaluate(() => document.fonts.ready);

    const book = page.locator("[data-read-book]");
    const series = page.locator("[data-card-series]");
    const question = series.getByRole("heading", { level: 1 });
    const lesson = book.locator("article:visible");
    await expect(lesson).toHaveCount(1);
    const opening = await lesson.boundingBox();
    await book.evaluate((node) => {
      const watch = new MutationObserver(() => {
        if (node.getAttribute("data-phase") !== "closing") return;
        const mark = node.querySelector("[data-read-mark]");
        node.setAttribute("data-animated-mark", String(Boolean(mark?.getClientRects().length)));
        watch.disconnect();
      });
      watch.observe(node, { attributes: true, attributeFilter: ["data-phase"] });
    });

    await page.getByRole("button", { name: "J’ai lu" }).click();
    await expect(book).toHaveAttribute("data-animated-mark", "true");
    await expect(book).toHaveAttribute("data-phase", "recall");
    await expect(question).toBeFocused();
    await expect(question).toBeInViewport();
    await page.keyboard.press("2");
    await expect(series.locator('[data-answer="correct"]')).toBeVisible();
    await expect(series.locator("[data-card-stage] article")).toBeVisible();
    await expect(question.locator("svg")).toHaveCount(0);

    const geometry = await question.evaluate((heading) => {
      const card = heading.closest("article")!;
      const bounds = card.getBoundingClientRect();
      const tape = card.querySelector("[data-cut]")!.getBoundingClientRect();
      const meta = card.querySelector("header")!.getBoundingClientRect();
      const choice = card.querySelector('[data-answer="correct"]')!;
      const circle = choice.querySelector("[data-pen-circle] path")!.getBoundingClientRect();
      const label = choice.lastElementChild!.getBoundingClientRect();
      const buttons = [...card.querySelectorAll<HTMLButtonElement>("button[data-answer], button[aria-disabled]")];
      const options = buttons.map((button) => button.getBoundingClientRect());
      const action = card.querySelector("[data-card-actions]")?.getBoundingClientRect();
      const feedback = card.querySelector("[aria-live]")!;
      const feedbackBounds = feedback.getBoundingClientRect();
      return {
        left: bounds.left,
        cardWidth: bounds.width,
        tapeGap: meta.top - tape.bottom,
        circleGap: label.left - circle.right,
        minOptionHeight: Math.min(...options.map((option) => option.height)),
        maxOptionGap: Math.max(...options.slice(1).map((option, i) => option.top - options[i].bottom)),
        correctionGap: feedbackBounds.top - options.at(-1)!.bottom,
        actionGap: action ? action.top - feedbackBounds.bottom : 0,
        line: Number.parseFloat(getComputedStyle(feedback).lineHeight),
        actionFits: Boolean(action && action.bottom <= bounds.bottom),
        width: document.documentElement.scrollWidth,
      };
    });

    expect(geometry.width).toBe(width);
    expect(geometry.left).toBeCloseTo(opening!.x);
    expect(geometry.cardWidth).toBeCloseTo(opening!.width);
    expect(geometry.tapeGap).toBeGreaterThan(0);
    expect(geometry.circleGap).toBeGreaterThan(0);
    expect(geometry.minOptionHeight).toBeGreaterThanOrEqual(44);
    expect(geometry.maxOptionGap).toBeLessThanOrEqual(8);
    expect(geometry.correctionGap).toBeCloseTo(geometry.line);
    expect(geometry.actionGap).toBeCloseTo(geometry.line);
    expect(geometry.actionFits).toBe(true);

    if (width === 375 && browserName === "chromium") {
      const axe = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
      expect(axe.violations).toHaveLength(0);
    }
    await page.screenshot({ path: `screenshots/lot-6-revue-finale-${browserName}-${width}.png`, fullPage: true });
  });
}
