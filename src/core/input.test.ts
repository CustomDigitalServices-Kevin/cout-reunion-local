import { expect, test } from "vitest";
import { formatDuration, formatMoney } from "./format";
import { parseNumber, ranges } from "./input";

test("reads French and English decimals and spaces", () => {
  expect(parseNumber("45,50", ranges.rate)).toBe(45.5);
  expect(parseNumber("45.5", ranges.rate)).toBe(45.5);
  expect(parseNumber("1\u202f200", ranges.rate)).toBe(1200);
});

test.each(["", "abc", "-4", "1,2,3", "1e3", "45,505", "100001"])("rejects %j as a rate", (text) => {
  expect(parseNumber(text, ranges.rate)).toBeNull();
});

test("rejects half a person and a zero minute target", () => {
  expect(parseNumber("2,5", ranges.people)).toBeNull();
  expect(parseNumber("0", ranges.people)).toBe(0);
  expect(parseNumber("0", ranges.target)).toBeNull();
});

test("formats durations beyond one day and money per language", () => {
  expect(formatDuration(3_723_999)).toBe("01:02:03");
  expect(formatDuration(100 * 3_600_000)).toBe("100:00:00");
  expect(formatMoney(12_000, "EUR", "fr")).toBe("120,00\u00a0€");
  expect(formatMoney(12_000, "EUR", "en")).toBe("€120.00");
});
