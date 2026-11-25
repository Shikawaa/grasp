import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const guides = {
  fr: {
    open: "Explique-moi",
    question: "Pourquoi Rome payait-elle la soie si cher",
    field: "Pose ta question",
    send: "Envoyer la question",
    reply: "Dans cet exemple, les marchands transportent la soie par étapes",
    back: "Revenir à la carte",
    complete: "Objectif atteint. À demain.",
    next: "Anecdote suivante",
    retry: "Réessayer",
  },
  en: {
    open: "Explain this",
    question: "Why did Rome pay so much for silk",
    field: "Ask a question",
    send: "Send question",
    reply: "In this example, merchants carry the silk in stages",
    back: "Back to the card",
    complete: "Goal done. See you tomorrow.",
    next: "Next fact",
    retry: "Try again",
  },
};

function sheet(page: Page, code: string) {
  return page.locator("[data-component-sheet]").filter({
    has: page.locator("code", { hasText: new RegExp(`^${code}$`) }),
  });
}

for (const locale of ["fr", "en"] as const) {
  for (const width of [375, 768, 1024, 1440]) {
    test(`les fiches en ${locale} tiennent dans le carnet à ${width} px`, async ({ page, context, browserName, baseURL }) => {
      test.skip(browserName === "webkit" && width !== 375, "WebKit mobile à 375 px");
      await page.setViewportSize({ width, height: 900 });
      await context.addCookies([{ name: "lang", value: locale, url: baseURL }]);
      await page.goto("/styleguide");
      await page.evaluate(() => document.fonts.ready);

      const titles = page.locator("section[aria-labelledby=styleguide-paper] [data-paper-title]");
      expect(await titles.count()).toBeGreaterThan(7);
      const failures = await titles.evaluateAll((elements) => elements.flatMap((element) => {
        const { lineHeight } = getComputedStyle(element);
        return (element as HTMLElement).offsetHeight > Number.parseFloat(lineHeight) * 2 + 1
          ? [element.textContent]
          : [];
      }));
      expect(failures).toEqual([]);
      const misaligned = await titles.evaluateAll((elements) => {
        const desktop = matchMedia("(min-width: 64rem)").matches;
        const root = getComputedStyle(document.documentElement);
        const size = parseFloat(root.fontSize);
        const grid = parseFloat(root.getPropertyValue(desktop ? "--grid-desktop" : "--grid-mobile")) * size;
        const rule = parseFloat(root.getPropertyValue(desktop ? "--rule-baseline-desktop" : "--rule-baseline-mobile")) * size;

        return elements.flatMap((element) => {
          const article = element.closest("article")!;
          const { transform } = article.style;
          article.style.transform = "none";
          const start = article.getBoundingClientRect().top + parseFloat(getComputedStyle(article).borderTopWidth);
          const probe = document.createElement("span");
          probe.style.cssText = "display:inline-block;width:0;height:0";
          element.prepend(probe);
          const difference = start + rule - probe.getBoundingClientRect().bottom;
          const deviation = difference - Math.round(difference / grid) * grid;
          probe.remove();
          article.style.transform = transform;
          return deviation < -1 || deviation > 4 ? [{ title: element.textContent, deviation }] : [];
        });
      });
      expect(misaligned).toEqual([]);

      const ribbon = page.locator("[data-long-ribbon]");
      const ribbonText = await ribbon.textContent();
      const segmenter = new Intl.Segmenter(locale, { granularity: "grapheme" });
      expect(Array.from(segmenter.segment(ribbonText ?? ""))).toHaveLength(55);
      const ribbonFit = await ribbon.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        const box = element.parentElement!.getBoundingClientRect();
        return Array.from(range.getClientRects()).every((line) => line.left > box.left && line.right < box.right);
      });
      expect(ribbonFit).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

      const proposal = sheet(page, "ProposalCard");
      const buttons = proposal.getByRole("button");
      await expect(buttons.nth(1)).toHaveAttribute("aria-pressed", "false");
      await buttons.nth(1).focus();
      await page.keyboard.press("Space");
      await expect(buttons.nth(1)).toHaveAttribute("aria-pressed", "true");
      await expect(buttons.nth(0)).toHaveAttribute("aria-pressed", "false");

      const selectedNote = proposal.locator("[data-proposal-choice]");
      expect(await selectedNote.evaluate((element) => {
        const box = element.getBoundingClientRect();
        const mark = element.closest("article")!.querySelector("svg")!.getBoundingClientRect();
        return mark.right < box.left;
      })).toBe(true);
    });
  }

  for (const width of [375, 1440]) {
    test(`Explication et états des fiches en ${locale} à ${width} px`, async ({ page, context, browserName, baseURL }) => {
      test.skip(browserName === "webkit" && width !== 375, "WebKit mobile à 375 px");
      await page.setViewportSize({ width, height: 900 });
      await context.addCookies([{ name: "lang", value: locale, url: baseURL }]);
      await page.goto("/styleguide");

      const copy = guides[locale];
      const explanation = sheet(page, "ExplainSheet");
      const open = explanation.getByRole("button", { name: copy.open, exact: true });
      await expect(open.locator("[data-highlight]")).toHaveCSS("background-image", /linear-gradient/);
      await expect(open).toHaveCSS("font-weight", "700");
      await open.focus();
      await page.keyboard.press("Enter");
      const panel = width === 375
        ? page.getByRole("dialog")
        : explanation.getByRole("region", { name: new RegExp(copy.question, "i") });
      await expect(panel).toBeVisible();
      if (width === 375 && browserName === "chromium") {
        const axe = await new AxeBuilder({ page }).include('[role="dialog"]').withTags(wcagTags).analyze();
        expect(axe.violations).toHaveLength(0);
      }
      if (width === 1440) {
        const headings = panel.locator("h4");
        await expect(headings).toBeFocused();
        await expect(headings).toContainText(copy.question);
      }
      await panel.getByRole("textbox", { name: copy.field }).fill("Rome");
      await panel.getByRole("button", { name: copy.send }).click();
      await expect(panel.getByText(copy.reply, { exact: false })).toBeVisible();

      if (width === 375) await page.keyboard.press("Escape");
      else await panel.getByRole("button", { name: copy.back }).click();
      await expect(panel).toHaveCount(0);
      await expect(open).toBeFocused();

      const objective = sheet(page, "ObjectiveList");
      for (const checkbox of await objective.getByRole("checkbox").all()) await checkbox.press("Space");
      await expect(objective.getByText(copy.complete)).toBeVisible();

      const facts = sheet(page, "FactRotator");
      const first = await facts.locator('[data-current="true"]').textContent();
      await expect(facts.locator('[data-current="true"]')).toHaveCSS("animation-name", "none");
      await facts.getByRole("button", { name: copy.next }).click();
      await expect(facts.locator('[data-current="true"]')).not.toHaveText(first ?? "");

      const sources = sheet(page, "SourcesList");
      const preview = sources.locator('[data-preview-surface="desk"]');
      await expect(preview).toHaveCSS("background-image", "none");
      const select = sources.getByRole("combobox");
      await select.selectOption("loading");
      await expect(sources.getByRole("status")).toBeVisible();
      await expect(preview.locator("article")).toHaveCount(1);
      await select.selectOption("empty");
      await expect(sources.getByRole("button")).toBeVisible();
      await expect(preview.locator("article")).toHaveCount(1);
      await select.selectOption("error");
      await expect(sources.getByRole("alert")).toBeVisible();
      await expect(preview.locator("article")).toHaveCount(1);
      const retry = sources.getByRole("button", { name: copy.retry });
      await expect(retry.locator("[data-highlight]")).toHaveCSS("background-image", /linear-gradient/);
      await expect(retry).toHaveCSS("font-weight", "700");
      await retry.click();
      await expect(sources.getByRole("link")).toHaveCount(1);
      await expect(select).toBeFocused();
    });
  }

  for (const route of ["/welcome", "/styleguide"]) {
    test(`contrôles Axe en ${locale} sur ${route}`, async ({ page, context, browserName, baseURL }) => {
      test.skip(browserName !== "chromium", "Audit automatisé en Chromium");
      await page.setViewportSize({ width: 375, height: 812 });
      await context.addCookies([{ name: "lang", value: locale, url: baseURL }]);
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);

      const axe = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
      expect(axe.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
    });
  }
}
