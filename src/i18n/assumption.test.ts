import { expect, test } from "vitest";
import { en } from "./en";
import { fr } from "./fr";

test("the assumption matches the suggested frequencies", () => {
  const perYear = (label: string) => Number(/\d+/.exec(label)?.[0]);
  // 261 weekdays, 52 weeks and 12 months in a year.
  expect(Math.round((261 - perYear(fr.frequencies.daily)) / 5)).toBe(8);
  expect(52 - perYear(fr.frequencies.weekly)).toBe(6);
  expect(52 - 2 * perYear(fr.frequencies.biweekly)).toBe(6);
  expect(12 - perYear(fr.frequencies.monthly)).toBe(1);
  expect(fr.assumption).toMatch(/huit semaines .* quotidienne, six .* un mois/);
  expect(en.assumption).toMatch(/eight weeks .* daily meeting, six .* one month/);
});
