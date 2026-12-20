import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

/** Деньги на странице — с неразрывными пробелами; в ожиданиях пишем обычные. */
const rub = (text: string) => new RegExp(text.replaceAll(" ", "\\s"));

const HEADLINES = {
  received: "Заявка принята, скоро начнём подбор",
  matching_started: "Подбираем товары: готово 4 из 10",
  matching_partial: "Подобрали 9 из 10 позиций",
  offer_ready: "Предложение готово, ждём оплату",
  paid: "Оплата получена, готовим отгрузку",
  shipped: "Заказ передан в доставку",
  completed: "Заявка выполнена",
} as const;

const statusHeadline = (page: Page) => page.locator("#status-headline");
const summary = (page: Page) => page.getByRole("region", { name: "Итог и оплата" });
const positions = (page: Page) => page.getByRole("region", { name: "Позиции заявки" }).getByRole("listitem");

test.describe("исходная заявка", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("./");
  });

  test("номер заявки и реквизиты плательщика", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Заявка №\s853933/);

    const payer = page.getByRole("region", { name: "Плательщик" });
    await expect(payer).toContainText("ООО Учебный покупатель");
    await expect(payer).toContainText("0000000000");
    await expect(payer).toContainText("Учебный адрес, дом 0");
    await expect(payer).toContainText("buyer@example.com");
  });

  test("статус: что происходит, пройденные этапы, что дальше и что нужно от покупателя", async ({ page }) => {
    await expect(statusHeadline(page)).toHaveText(rub(HEADLINES.matching_partial));
    await expect(page.locator('[aria-current="step"]')).toContainText("Подбор");
    await expect(page.getByRole("heading", { name: "Что дальше" })).toBeVisible();
    await expect(page.getByText("Можно оплатить заранее")).toBeVisible();
  });

  test("итог по оценённым позициям с пояснением, что он изменится", async ({ page }) => {
    await expect(summary(page)).toContainText("Итого по оценённым позициям");
    await expect(summary(page)).toContainText(rub("131 786,00 ₽"));
    await expect(summary(page)).toContainText("итог предварительный");
    await expect(summary(page)).toContainText("итог вырастет");
  });

  test("итог сходится с суммами строк", async ({ page }) => {
    await expect(positions(page)).toHaveCount(10);

    const lineTotals = await page.locator("li.item").evaluateAll((rows) =>
      rows.map((row) => {
        const label = [...row.querySelectorAll("dt")].find((dt) => dt.textContent === "Сумма");
        const value = label?.nextElementSibling?.textContent ?? "";
        const digits = value.replace(/[^\d,]/g, "").replace(",", "");
        return digits === "" ? null : Number(digits);
      }),
    );

    expect(lineTotals.filter((v) => v !== null)).toHaveLength(9);
    expect(lineTotals.reduce<number>((sum, v) => sum + (v ?? 0), 0)).toBe(13_178_600);
  });

  test("позиция в подборе не выглядит бесплатной или ошибкой", async ({ page }) => {
    const pending = page.locator('li[data-status="pending"]');
    await expect(pending).toHaveCount(1);
    await expect(pending).toContainText("Тройник DN160/110 45°");
    await expect(pending).toContainText("4 шт.");
    await expect(pending).toContainText("Подбираем товар");
    await expect(pending).toContainText("не входит в итог");
    await expect(pending).not.toContainText("0,00");
    await expect(pending.getByRole("alert")).toHaveCount(0);
  });

  test("счёт скачивается настоящим PDF", async ({ page }) => {
    const downloadPromise = page.waitForEvent("download");
    await summary(page).getByRole("link", { name: "Скачать счёт, PDF" }).click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toBe("invoice-DEMO-853933.pdf");
    const file = await readFile(await download.path());
    expect(file.subarray(0, 5).toString()).toBe("%PDF-");
  });
});

test.describe("демо-режим", () => {
  test("переключение состояний меняет адрес, статус, итог и счёт", async ({ page }) => {
    await page.goto("./");
    const demo = page.getByRole("navigation", { name: "Демо-режим" });

    await demo.getByRole("link", { name: "Предложение готово" }).click();
    await expect(page).toHaveURL(/\/state\/offer_ready\/$/);
    await expect(statusHeadline(page)).toHaveText(HEADLINES.offer_ready);
    await expect(summary(page)).toContainText(rub("141 186,00 ₽"));
    await expect(page.getByText("Нужно ваше действие")).toBeVisible();
    await expect(demo.getByRole("link", { name: "Предложение готово" })).toHaveAttribute("aria-current", "page");

    await demo.getByRole("link", { name: "Оплачено" }).click();
    await expect(statusHeadline(page)).toHaveText(HEADLINES.paid);
    await expect(summary(page)).toContainText("Оплачено");

    await page.goBack();
    await expect(statusHeadline(page)).toHaveText(HEADLINES.offer_ready);
  });

  test("предложение готово: счёт на все позиции скачивается", async ({ page }) => {
    await page.goto("state/offer_ready/");

    const downloadPromise = page.waitForEvent("download");
    await summary(page).getByRole("link", { name: "Скачать счёт, PDF" }).click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toBe("invoice-DEMO-853933-2.pdf");
    expect((await readFile(await download.path())).subarray(0, 5).toString()).toBe("%PDF-");
  });

  test.describe("без JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    for (const [id, headline] of Object.entries(HEADLINES)) {
      test(`состояние ${id} целиком есть в HTML`, async ({ page }) => {
        await page.goto(id === "matching_partial" ? "./" : `state/${id}/`);
        await expect(statusHeadline(page)).toHaveText(rub(headline));
        await expect(positions(page)).toHaveCount(10);
      });
    }
  });

  test("неизвестное состояние — страница 404", async ({ page }) => {
    const response = await page.goto("state/unknown/");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Такой страницы нет");
  });
});

test.describe("вёрстка и доступность", () => {
  for (const path of ["./", "state/received/", "state/offer_ready/", "state/completed/"]) {
    test(`${path}: без горизонтальной прокрутки и нарушений WCAG AA`, async ({ page }) => {
      await page.goto(path);

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);

      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual(
        [],
      );
    });
  }

  test("ссылка «К заявке» первой получает фокус с клавиатуры", async ({ page, isMobile }) => {
    test.skip(isMobile, "на телефоне нет клавиатурной навигации");
    await page.goto("./");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "К заявке" })).toBeFocused();
  });
});
