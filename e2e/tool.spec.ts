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
  ["en", "$120.00", "$5,520.00"],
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
  await expect(page.getByTestId("gap")).toHaveText("00:01:00");
  await expect(page.getByTestId("difference")).toHaveText("4,00\u00a0€");
  await expect(page.getByText("Coût du dépassement")).toBeVisible();
  await page.getByTestId("reset").click();
  await expect(page.getByTestId("elapsed")).toHaveText("00:00:00");
  await expect(page.getByTestId("state")).toHaveText("Chronomètre à l'arrêt");
  // A reset by mistake: the meeting goes on as if nothing had happened.
  await page.getByTestId("undo").click();
  await expect(page.getByTestId("elapsed")).toHaveText(/^00:06:/);
  await expect(page.getByTestId("undo")).toHaveCount(0);
});

test("reads English thousands separators", async ({ page }) => {
  await openApp(page, "en");
  await page.getByTestId("remove-2").click();
  await page.getByTestId("people-1").fill("1,000");
  // 1,000 people at 60 per hour for the 30 minute target.
  await expect(page.getByTestId("target-cost")).toHaveText("$30,000.00");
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

test("someone joins: the past keeps its cost, unless it was a correction", async ({ page }) => {
  await page.clock.install({ time: start });
  await openApp(page);
  // The test clock ticks on its own: freeze it, then jump.
  await page.clock.pauseAt(new Date(start.getTime() + 60_000));
  await fourPeople(page);
  await page.getByTestId("toggle").click();
  await page.clock.fastForward("10:00");
  await page.getByTestId("people-1").fill("6");
  await expect(page.getByTestId("changed")).toContainText("00:10:00");
  await expect(page.getByTestId("cost")).toHaveText("40,00\u00a0€");
  await page.clock.fastForward("20:00");
  await expect(page.getByTestId("cost")).toHaveText("160,00\u00a0€");
  await expect(page).toHaveTitle(/^160,00\s€ · 00:30:00/);
  // An unreadable field hides the total without losing the measure.
  await page.getByTestId("people-1").fill("");
  await expect(page.getByTestId("cost")).toHaveText("...");
  await page.getByTestId("people-1").fill("6");
  await expect(page.getByTestId("cost")).toHaveText("160,00\u00a0€");
  await expect(page.getByTestId("summary")).toContainText("Le coût horaire a changé");
  await page.getByTestId("adjust-5").click();
  await page.getByTestId("adjust5").click();
  await expect(page.getByTestId("cost")).toHaveText("160,00\u00a0€");
  await page.getByTestId("correct").click();
  await expect(page.getByTestId("cost")).toHaveText("180,00\u00a0€");
  await page.getByTestId("undo").click();
  await expect(page.getByTestId("cost")).toHaveText("160,00\u00a0€");
  await page.getByTestId("correct").click();
  await expect(page.getByTestId("changed")).toHaveCount(0);
  await page.getByTestId("people-1").fill("8");
  await expect(page.getByTestId("changed")).toContainText("00:30:00");
  // The accessibility engine needs a clock that runs.
  await page.clock.resume();
  await accessible(page);
});

test("a stopwatch started late or left running is corrected", async ({ page }) => {
  await page.clock.install({ time: start });
  await openApp(page);
  // The test clock ticks on its own: freeze it, then jump.
  await page.clock.pauseAt(new Date(start.getTime() + 60_000));
  await fourPeople(page);
  await page.getByTestId("adjust-1").click();
  await expect(page.getByTestId("elapsed")).toHaveText("00:00:00");
  await page.getByTestId("adjust5").click();
  await expect(page.getByTestId("elapsed")).toHaveText("00:05:00");
  await expect(page.getByTestId("cost")).toHaveText("20,00\u00a0€");
  await page.getByTestId("toggle").click();
  await page.clock.fastForward("02:00");
  await page.getByTestId("adjust-5").click();
  await expect(page.getByTestId("elapsed")).toHaveText("00:02:00");
  await page.getByTestId("adjust-5").click();
  await expect(page.getByTestId("elapsed")).toHaveText("00:00:00");
});

for (const [language, typed, hourly, field] of [
  ["fr", "42 000", "38,68\u00a0€", "38,68"],
  ["en", "60,000", "$41.25", "41.25"],
] as const) {
  test("works out an hourly cost from a salary, " + language, async ({ page }) => {
    await openApp(page, language);
    await page.getByTestId("salary-open").click();
    await page.getByTestId("salary").fill(typed);
    await expect(page.getByTestId("salary-result")).toHaveText(hourly);
    await page.getByTestId("salary-target").selectOption({ index: 1 });
    await page.getByTestId("salary-use").click();
    await expect(page.getByTestId("rate-2")).toHaveValue(field);
    await expect(page.getByTestId("rate-1")).toHaveValue("60");
    await accessible(page);
    await fits(page);
    // The message belongs to the applied value.
    await expect(page.locator(".salary [role=status]")).not.toBeEmpty();
    await page.getByTestId("rate-2").fill("50");
    await expect(page.locator(".salary [role=status]")).toBeEmpty();
    await page.getByTestId("salary").fill("9999999");
    await expect(page.getByTestId("salary-use")).toBeEnabled();
    await page.getByTestId("hours").fill("1");
    await expect(page.getByTestId("salary-use")).toBeDisabled();
    await page.getByTestId("hours").fill("0");
    await expect(page.getByTestId("salary-use")).toBeDisabled();
  });
}

test("copies a summary without the hourly costs", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: (text: string) => {
          document.documentElement.dataset.copied = text;
          return Promise.resolve();
        },
      },
    });
  });
  await openApp(page);
  await fourPeople(page);
  await page.getByTestId("copy").click();
  await expect(page.getByText("Copié", { exact: true })).toBeVisible();
  const text = await page.evaluate(() => document.documentElement.dataset.copied ?? "");
  // The message outlives the next tick of the stopwatch, then goes away.
  await page.getByTestId("toggle").click();
  await page.getByTestId("copy").click();
  await expect(page.getByTestId("elapsed")).toHaveText("00:00:02");
  await expect(page.getByText("Copié", { exact: true })).toBeVisible();
  await expect(page.getByText("Copié", { exact: true })).toHaveCount(0);
  expect(text.replace(/[\u00a0\u202f]/g, " ").split("\n")).toEqual([
    "Coût de la réunion (estimation)",
    "Participants : Équipe 4",
    "Durée : 00:30:00",
    "Coût prévu : 120,00 €",
    "Coût annuel (46 par an) : 5 520,00 €",
  ]);
});

test("keeps the keyboard in place, survives a double click and odd names", async ({ page }) => {
  await openApp(page);
  const toggle = page.getByTestId("toggle");
  await toggle.dblclick();
  await expect(page.getByTestId("state")).toHaveText("Chronomètre en marche");
  await page.getByTestId("adjust5").click();
  await page.getByTestId("people-1").fill("6");
  await page.getByTestId("correct").press("Enter");
  await expect(toggle).toBeFocused();
  await page.getByTestId("undo").press("Enter");
  await expect(toggle).toBeFocused();
  await toggle.press("Enter");
  // The cost stays in the tab during a pause.
  await expect(page).toHaveTitle(/€ · 00:05:/);
  await page.getByTestId("reset").focus();
  await page.keyboard.down("Enter");
  await expect(toggle).toBeFocused();
  // The key is still held down: it repeats on the button that has just received the focus.
  await page.keyboard.down("Enter");
  await page.keyboard.up("Enter");
  await expect(page.getByTestId("state")).toHaveText("Chronomètre à l'arrêt");
  await expect(page.getByTestId("undo")).toBeVisible();
  await page.getByTestId("name-1").fill("$& {name}");
  await expect(page.getByTestId("remove-1")).toHaveText("Supprimer $& {name}");
  await page.getByTestId("remove-2").press("Enter");
  await expect(page.getByTestId("add")).toBeFocused();
  await page.getByTestId("add").click();
  await page.getByTestId("add").click();
  await page.getByTestId("remove-1").dblclick();
  await expect(page.getByTestId("remove-2")).toBeVisible();
});

test("switching language keeps the country of the averages, like the currency", async ({
  page,
}) => {
  await openApp(page);
  await page.getByTestId("salary-open").click();
  await page.getByTestId("lang-en").click();
  await expect(page.getByTestId("salary-result")).toHaveText("€40.80");
  await expect(page.locator(".salary small")).toContainText("France");
});
