import { expect, test } from "@playwright/test";

const viewports = [
  { columns: 1, height: 812, width: 375 },
  { columns: 2, height: 1024, width: 768 },
  { columns: 3, height: 900, width: 1440 },
] as const;

for (const viewport of viewports) {
  test(`le styleguide reste lisible à ${viewport.width} px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/styleguide", { waitUntil: "networkidle" });

    const dimensions = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    expect(dimensions.scrollWidth).toBe(dimensions.clientWidth);

    const sheets = page.locator("[data-component-sheet]");
    await expect(sheets).toHaveCount(27);

    const firstRowTops = await sheets.evaluateAll((elements, columns) =>
      elements.slice(0, columns).map((element) => element.getBoundingClientRect().top),
      viewport.columns,
    );
    expect(new Set(firstRowTops).size).toBe(1);

    const robots = page.locator('meta[name="robots"]');
    await expect(robots).toHaveAttribute("content", /noindex/);
    await expect(robots).toHaveAttribute("content", /nofollow/);
  });
}

test("le chargement dessiné devient statique en mouvement réduit", async ({ page }) => {
  await page.setViewportSize({ height: 812, width: 375 });
  await page.goto("/styleguide", { waitUntil: "networkidle" });

  const loadingPath = page.locator('[role="status"] path').first();
  await expect(loadingPath).toHaveCSS("animation-name", "none");

  const drawOnceSheet = page.locator("[data-component-sheet]").filter({
    has: page.locator("code", { hasText: "DrawOnce" }),
  });
  for (const path of await drawOnceSheet.locator("path").all()) {
    await expect(path).toHaveCSS("stroke-dashoffset", "0px");
  }
});

test("les états interactifs et de données restent distincts", async ({ page }) => {
  await page.setViewportSize({ height: 900, width: 1440 });
  await page.goto("/styleguide", { waitUntil: "networkidle" });

  const tapeButtonSheet = page.locator("[data-component-sheet]").filter({
    has: page.locator("code", { hasText: "TapeButton" }),
  });
  const restButton = tapeButtonSheet.locator('button[data-state="rest"]');
  const loadingButton = tapeButtonSheet.locator('button[data-state="loading"]');
  const disabledButton = tapeButtonSheet.locator('button[data-state="disabled"]');
  const buttonMetrics = await Promise.all(
    [restButton, loadingButton].map((locator) =>
      locator.evaluate((element) => {
        return {
          background: getComputedStyle(element, "::before").backgroundColor,
          height: (element as HTMLElement).offsetHeight,
          width: (element as HTMLElement).offsetWidth,
        };
      }),
    ),
  );
  expect(buttonMetrics[1]).toEqual(buttonMetrics[0]);
  await expect(loadingButton.locator('[role="status"]')).toHaveCount(1);
  await expect(disabledButton).toBeDisabled();
  await expect(disabledButton).toHaveCSS("text-decoration-line", "none");
  await expect(disabledButton).toHaveAccessibleDescription(
    "Choisis un thème pour continuer.",
  );
  await expect(
    tapeButtonSheet.getByText("Choisis un thème pour continuer.", { exact: true }),
  ).toBeVisible();

  const buttonFocus = tapeButtonSheet.locator('button[data-state="focus"]');
  await expect(buttonFocus).toHaveCSS("outline-color", "rgb(31, 27, 22)");
  await expect(buttonFocus).toHaveCSS("outline-style", "dashed");
  await expect(buttonFocus).toHaveCSS("outline-width", "2px");

  const checkBoxSheet = page.locator("[data-component-sheet]").filter({
    has: page.locator("code", { hasText: "CheckBox" }),
  });
  const emptyHover = checkBoxSheet.locator(
    'button[aria-checked="false"][data-state="hover"]',
  );
  const checkedHover = checkBoxSheet.locator(
    'button[aria-checked="true"][data-state="hover"]',
  );
  await expect(emptyHover.locator("svg")).toHaveCount(0);
  await expect(checkedHover.locator("svg")).toHaveCount(1);

  const checkBoxFocus = checkBoxSheet.locator(
    'button[aria-checked="false"][data-state="focus"]',
  );
  await expect(checkBoxFocus).toHaveCSS("outline-color", "rgb(31, 27, 22)");
  await expect(checkBoxFocus).toHaveCSS("outline-style", "dashed");
  await expect(checkBoxFocus).toHaveCSS("outline-width", "2px");

  const weekStripSheet = page.locator("[data-component-sheet]").filter({
    has: page.locator("code", { hasText: "WeekStrip" }),
  });
  await expect(weekStripSheet.locator("li [data-highlight]")).toHaveCount(4);
  await expect(weekStripSheet).toContainText("4 sur 7 cette semaine");
  await expect(weekStripSheet.getByLabel("mardi, fait")).toBeVisible();
  await expect(weekStripSheet.getByLabel("jeudi, aujourd’hui")).toBeVisible();
  const retry = weekStripSheet.getByRole("button", { name: "Réessayer" });
  await expect(retry).toBeVisible();
  await expect(retry).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(retry.locator("[data-highlight]")).toHaveCSS("background-image", /linear-gradient/);

  const tallySheet = page.locator("[data-component-sheet]").filter({
    has: page.locator("code", { hasText: "Tally" }),
  });
  const tallies = tallySheet.locator("[data-tally]");
  await expect(tallies.nth(0).locator("line")).toHaveCount(5);
  await expect(tallies.nth(0).locator("line").last()).toHaveAttribute(
    "data-tally-diagonal",
    "true",
  );
  const tallyStrokeStyles = await tallies.nth(0).locator("line").evaluateAll((lines) =>
    lines.map((line) => ({
      stroke: getComputedStyle(line).stroke,
      width: getComputedStyle(line).strokeWidth,
    })),
  );
  expect(new Set(tallyStrokeStyles.map(({ stroke }) => stroke)).size).toBe(1);
  expect(new Set(tallyStrokeStyles.map(({ width }) => width)).size).toBe(1);
  await expect(tallies.nth(1).locator("line")).toHaveCount(8);
  await expect(tallySheet).toContainText("0 réponse sur 9");
});

test("les couleurs et contrôles réservés au guide sont complets", async ({ page }) => {
  await page.setViewportSize({ height: 900, width: 1440 });
  await page.goto("/styleguide", { waitUntil: "networkidle" });

  const colors = page.locator("[data-theme-color]");
  await expect(colors).toHaveCount(16);
  await expect(page.locator("[data-theme-color-family]")).toHaveCount(6);
  const ratios = await colors.evaluateAll((elements) =>
    elements.map((element) => Number(element.getAttribute("data-contrast-with-ink"))),
  );
  expect(ratios.every((ratio) => ratio >= 4.5)).toBe(true);

  await expect(page.locator("[data-component-sheet] code")).toHaveCount(27);
  const technicalNamesFollowTitles = await page
    .locator("[data-component-sheet] header")
    .evaluateAll((headers) =>
      headers.every((header) => {
        const title = header.querySelector("h3")?.getBoundingClientRect();
        const code = header.querySelector("code")?.getBoundingClientRect();
        return Boolean(title && code && code.top >= title.bottom);
      }),
    );
  expect(technicalNamesFollowTitles).toBe(true);

  const memoryMeters = page.getByRole("img", { name: /Mémoire.*4.*5/ });
  await expect(memoryMeters).toHaveCount(17);
  for (const color of await colors.all()) {
    const meter = color.getByRole("img", { name: /Mémoire.*4.*5/ });
    const segments = meter.locator(":scope > span");
    await expect(segments).toHaveCount(5);
    for (let index = 0; index < 5; index += 1) {
      await expect(segments.nth(index)).toHaveCSS(
        "border-color",
        "rgb(31, 27, 22)",
      );
      await expect(segments.nth(index)).toHaveCSS(
        "border-style",
        index < 4 ? "solid" : "dashed",
      );
    }
  }

  const circleSheet = page.locator("[data-component-sheet]").filter({
    has: page.locator("code", { hasText: "PenCircle" }),
  });
  const circleTextMargins = await circleSheet.locator("[data-pen-circle]").evaluateAll(
    (circles) =>
      circles.map((circle) => {
        const text = circle.querySelector(":scope > span")?.getBoundingClientRect();
        const drawing = circle.querySelector("path")?.getBoundingClientRect();
        if (!text || !drawing) return null;
        return {
          bottom: drawing.bottom - text.bottom,
          left: text.left - drawing.left,
          right: drawing.right - text.right,
          top: text.top - drawing.top,
          variant: circle.getAttribute("data-circle-variant"),
        };
      }),
  );
  expect(circleTextMargins).toHaveLength(4);
  for (const margins of circleTextMargins) {
    expect(margins).not.toBeNull();
    if (!margins) continue;
    const minimumMargin = margins.variant === "round" ? 3 : 12;
    expect(margins.left).toBeGreaterThanOrEqual(minimumMargin);
    expect(margins.right).toBeGreaterThanOrEqual(minimumMargin);
    expect(margins.top).toBeGreaterThanOrEqual(minimumMargin);
    expect(margins.bottom).toBeGreaterThanOrEqual(minimumMargin);
  }
  await expect(circleSheet.getByText("Incompréhensibilité", { exact: true })).toBeVisible();
  await expect(circleSheet.getByText("Épigraphique", { exact: true })).toBeVisible();
  const replayButtons = page.getByRole("button", { name: "Rejouer", exact: true });
  await expect(replayButtons).toHaveCount(2);
  await replayButtons.first().click();
  await replayButtons.last().click();
});

test("les libellés accessibles et les pluriels restent complets en anglais", async ({
  baseURL,
  page,
}) => {
  await page.context().addCookies([
    { name: "lang", url: baseURL, value: "en" },
  ]);
  await page.setViewportSize({ height: 812, width: 375 });
  await page.goto("/styleguide", { waitUntil: "networkidle" });

  await expect(page.getByLabel("Tuesday, done")).toBeVisible();
  await expect(page.getByLabel("Thursday, today")).toBeVisible();
  await expect(page.locator('[id="styleguide:week-strip:retry"]')).toHaveAccessibleName(
    "Try again",
  );
  await expect(page.getByText("0 answers out of 9", { exact: true })).toBeVisible();
  await expect(page.getByRole("img", { name: /Memory.*4.*5/ })).toHaveCount(17);
});

for (const copy of [
  { locale: "fr", read: "J’ai lu", reread: "Revoir le passage", passage: /Au Ier siècle/ },
  { locale: "en", read: "I’ve read it", reread: "Revisit the passage", passage: /In the first century/ },
] as const) {
  test(`les textes, lignes et tracés du carnet restent séparés en ${copy.locale}`, async ({ baseURL, page }) => {
    await page.context().addCookies([{ name: "lang", url: baseURL, value: copy.locale }]);

    for (const width of [320, 375, 768, 1024, 1440, 2560]) {
      await test.step(`${width} px`, async () => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto("/styleguide");
        await page.evaluate(() => document.fonts.ready);
        const book = page.locator("[data-read-book]");
        const passage = book.getByText(copy.passage);
        await expect(passage).toBeVisible();
        await book.getByRole("button", { name: copy.read, exact: true }).click();
        await expect(book).toHaveAttribute("data-phase", "recall");
        await expect(passage).toBeHidden();
        await book.locator("article").nth(1).getByRole("button").first().click();

        const geometry = await book.evaluate((book, desktop) => {
          const [lesson, card] = book.querySelectorAll("article");
          const rootSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
          const token = (name: string) => parseFloat(getComputedStyle(book).getPropertyValue(name)) * rootSize;
          const pitch = token(desktop ? "--grid-desktop" : "--grid-mobile");
          const offset = token(desktop ? "--rule-baseline-desktop" : "--rule-baseline-mobile");
          const baselines = [lesson, card].flatMap((leaf) => {
            const origin = leaf.getBoundingClientRect().top + leaf.clientTop + offset;
            const labels = leaf.querySelectorAll("p, h3, h4 > span:last-child, button > span:last-child, [data-read-mark] > span");
            return Array.from(labels).filter((label) =>
              label.textContent?.trim() && label.getClientRects().length &&
              !label.closest("[inert]") && getComputedStyle(label).visibility === "visible"
            ).map((label) => {
              const marker = document.createElement("span");
              marker.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
              label.prepend(marker);
              const distance = marker.getBoundingClientRect().top - origin;
              marker.remove();
              return {
                text: label.textContent?.trim(),
                error: Math.abs(distance - Math.round(distance / pitch) * pitch) / (rootSize / 16),
              };
            });
          });
          const question = card.querySelector("h4 > span:last-child");
          const arrow = card.querySelector("[data-hand-arrow]");
          const circle = card.querySelector('[data-answer="correct"] [data-pen-circle] path');
          const correctText = card.querySelector('[data-answer="correct"] > span:last-child');
          const heading = card.querySelector("h3");
          const tape = card.querySelector("[data-cut]");
          if (!question?.firstChild || !arrow || !circle || !correctText || !heading || !tape) {
            throw new Error("Éléments du carnet manquants");
          }
          const text = document.createRange();
          text.selectNodeContents(question.firstChild);
          return {
            arrowGap: text.getBoundingClientRect().left -
              Math.max(...Array.from(arrow.querySelectorAll("path"), path => path.getBoundingClientRect().right)),
            arrowVisible: arrow.getClientRects().length > 0,
            baselines,
            circleGap: correctText.getBoundingClientRect().left - circle.getBoundingClientRect().right,
            tapeGap: heading.getBoundingClientRect().top - tape.getBoundingClientRect().bottom,
            width: document.documentElement.scrollWidth,
          };
        }, width >= 1024);

        expect(geometry.width).toBe(width);
        expect(geometry.arrowVisible).toBe(width >= 1024);
        if (geometry.arrowVisible) expect(geometry.arrowGap).toBeGreaterThanOrEqual(8);
        expect(geometry.circleGap).toBeGreaterThan(0);
        expect(geometry.tapeGap).toBeGreaterThan(0);
        expect(geometry.baselines.length).toBeGreaterThanOrEqual(8);
        for (const { text, error } of geometry.baselines) {
          expect(error, text).toBeLessThanOrEqual(2.5);
        }

        await book.getByRole("button", { name: copy.reread, exact: true }).click();
        await expect(passage).toBeVisible();
        await expect(book.locator('[data-answer="correct"]')).toHaveCount(1);
      });
    }
  });
}

for (const copy of [
  { locale: "fr", today: "Aujourd’hui", themes: "Thèmes", capture: "Capturer" },
  { locale: "en", today: "Today", themes: "Themes", capture: "Capture" },
] as const) {
  test(`la navigation du carnet conserve ses repères en ${copy.locale}`, async ({ baseURL, page }) => {
    await page.context().addCookies([{ name: "lang", url: baseURL, value: copy.locale }]);
    await page.goto("/styleguide");
    await page.evaluate(() => document.fonts.ready);
    const book = page.locator("[data-navigation-book]");
    const mobile = book.locator('[data-notebook-nav="mobile"]');
    const desktop = book.locator('[data-notebook-nav="desktop"]');

    for (const width of [320, 375, 768, 1024, 1440, 2560]) {
      await page.setViewportSize({ width, height: 900 });
      const wide = width >= 1024;
      const visible = wide ? desktop : mobile;
      await expect(wide ? mobile : desktop).toBeHidden();
      await expect(visible.getByRole("link")).toHaveCount(3);

      const geometry = await visible.evaluate(nav => {
        const bounds = Array.from(nav.querySelectorAll("a"), link => link.getBoundingClientRect());
        const spread = nav.parentElement?.querySelector("[data-navigation-spread]")?.getBoundingClientRect();
        return {
          gap: (spread ? bounds[0].left - spread.right : 0),
          minWidth: Math.min(...bounds.map(box => box.width)),
          minHeight: Math.min(...bounds.map(box => box.height)),
          scrollWidth: document.documentElement.scrollWidth,
        };
      });
      expect(geometry.scrollWidth).toBe(width);
      expect(geometry.minWidth).toBeGreaterThanOrEqual(wide ? 88 : 44);
      expect(geometry.minHeight).toBeGreaterThanOrEqual(44);
      if (wide) expect(geometry.gap).toBeGreaterThanOrEqual(0);
    }

    for (const width of [375, 1024]) {
      await page.setViewportSize({ width, height: 900 });
      const nav = width >= 1024 ? desktop : mobile;
      const today = nav.getByRole("link", { name: copy.today, exact: true });
      const themes = nav.getByRole("link", { name: copy.themes, exact: true });
      await expect(today).toHaveAttribute("aria-current", "location");
      await today.focus();
      await page.keyboard.press("Tab");
      await expect(themes).toBeFocused();
      await expect(themes).toHaveCSS("outline-style", "dashed");
      await page.keyboard.press("Enter");
      await expect(themes).toHaveAttribute("aria-current", "location");
      await expect(book.locator('[data-navigation-panel="themes"]')).toBeVisible();
      await nav.getByRole("link", { name: copy.capture, exact: true }).click();
      await expect(book.locator('[data-navigation-panel="capture"]')).toBeVisible();
      await page.goBack();
      await expect(themes).toHaveAttribute("aria-current", "location");
      await today.click();
      await expect(book.locator('[data-navigation-panel="today"]')).toBeVisible();
    }
  });
}
