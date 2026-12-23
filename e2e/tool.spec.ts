import { expect, test, type Page } from "@playwright/test";
import { accessible, fits, openApp } from "./helpers";

const start = new Date("2026-12-23T09:00:00Z");

async function fourPeople(page: Page) {
  await page.getByTestId("remove-2").click();
  await page.getByTestId("people-1").fill("4");
  await page.getByTestId("rate-1").fill("60");
}

for (const [language, cost, annual] of [
  ["fr", "120,00\u00a0€", "5\u202f520,00\u00a0€"],
  ["en", "€120.00", "€5,520.00"],
] as const) {
  test(
    "FICHE: 4 people at 60 for 30 minutes cost 120 without pauses, " + language,
    async ({ page }) => {
      await page.clock.install({ time: start });
      await openApp(page, language);
      await fourPeople(page);
      const toggle = page.getByTestId("toggle");
      await toggle.click();
      // Jumps, as after a sleeping tab: thousands of ticks in one go crash the WebKit test build.
      await page.clock.fastForward("10:00");
      await toggle.click();
      await page.clock.fastForward("45:00");
      await expect(page.getByTestId("elapsed")).toHaveText("00:10:00");
      await toggle.click();
      await page.clock.fastForward("20:00");
      await expect(page.getByTestId("elapsed")).toHaveText("00:30:00");
      await expect(page.getByTestId("cost")).toHaveText(cost);
      await expect(page.getByTestId("annual-target")).toHaveText(annual);
      await toggle.click();
      await accessible(page);
      await fits(page);
      await page.screenshot({
        path: `test-results/filled-${language}-${String(page.viewportSize()?.width)}.png`,
        fullPage: true,
      });
    },
  );
}

test("shows overtime, then resets", async ({ page }) => {
  await page.clock.install({ time: start });
  await openApp(page);
  await fourPeople(page);
  await page.getByTestId("target").fill("5");
  await page.getByTestId("toggle").click();
  await page.clock.runFor("06:00");
  await expect(page.getByTestId("gap")).toHaveText("4,00\u00a0€ · 00:01:00");
  await expect(page.getByText("Dépassement")).toBeVisible();
  await page.getByTestId("reset").click();
  await expect(page.getByTestId("elapsed")).toHaveText("00:00:00");
  await expect(page.getByTestId("state")).toHaveText("Chronomètre à l'arrêt");
});

test("reads English thousands separators", async ({ page }) => {
  await openApp(page, "en");
  await page.getByTestId("remove-2").click();
  await page.getByTestId("people-1").fill("1,000");
  // 1,000 people at 60 per hour for the 30 minute target.
  await expect(page.getByTestId("target-cost")).toHaveText("€30,000.00");
});

test("hides every total while a field is invalid and fits at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await openApp(page);
  await page.getByTestId("rate-1").fill("soixante");
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByTestId("cost")).toHaveText("...");
  await expect(page.getByTestId("annual-target")).toHaveText("...");
  await page.getByTestId("add").click();
  await page.getByTestId("frequency").selectOption("custom");
  await accessible(page);
  await fits(page);
});
