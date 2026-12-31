import { expect, test } from "vitest";
import { formatDuration, formatMoney } from "./format";
import { parseNumber, ranges, typedAmount } from "./input";

test("reads French and English decimals and spaces", () => {
  expect(parseNumber("45,50", ranges.rate, "fr")).toBe(45.5);
  expect(parseNumber("45.5", ranges.rate, "fr")).toBe(45.5);
  expect(parseNumber("1\u202f200", ranges.rate, "fr")).toBe(1200);
});

test.each(["", "abc", "-4", "1,2,3", "1e3", "45,505", "100001"])("rejects %j as a rate", (text) => {
  expect(parseNumber(text, ranges.rate, "fr")).toBeNull();
});

test("rejects half a person and a zero minute target", () => {
  expect(parseNumber("2,5", ranges.people, "fr")).toBeNull();
  expect(parseNumber("0", ranges.people, "fr")).toBe(0);
  expect(parseNumber("0", ranges.target, "fr")).toBeNull();
});

test("formats durations beyond one day and money per language", () => {
  expect(formatDuration(3_723_999)).toBe("01:02:03");
  expect(formatDuration(100 * 3_600_000)).toBe("100:00:00");
  expect(formatMoney(12_000, "EUR", "fr")).toBe("120,00\u00a0€");
  expect(formatMoney(12_000, "EUR", "en")).toBe("€120.00");
});

test("accepts English thousands separators in English only", () => {
  expect(parseNumber("3,500", ranges.rate, "en")).toBe(3500);
  expect(parseNumber("3,500.50", ranges.rate, "en")).toBe(3500.5);
  expect(parseNumber("45,5", ranges.rate, "en")).toBe(45.5);
  // In French the comma is the decimal separator: 3,500 has three decimals.
  expect(parseNumber("3,500", ranges.rate, "fr")).toBeNull();
  for (const text of ["0,500", "3,50.5", "1,2,3", "3500,500"]) {
    expect(parseNumber(text, ranges.rate, "en")).toBeNull();
  }
});

test("reads the thousands shown in the English messages", () => {
  expect(parseNumber("10,000", ranges.people, "en")).toBe(10_000);
  expect(parseNumber("1,440", ranges.target, "en")).toBe(1440);
  expect(parseNumber("1,441", ranges.target, "en")).toBeNull();
});

test("writes an amount that it can read back", () => {
  expect(typedAmount(3_868, "fr")).toBe("38,68");
  expect(typedAmount(123_456, "en")).toBe("1234.56");
  for (const language of ["fr", "en"] as const) {
    for (const cents of [0, 5, 100, 99_999, 10_000_000]) {
      expect(parseNumber(typedAmount(cents, language), ranges.rate, language)).toBe(cents / 100);
    }
  }
});
