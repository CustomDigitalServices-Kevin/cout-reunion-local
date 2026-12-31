import type { Language } from "../i18n/language";

export interface Range {
  min: number;
  max: number;
  decimals: number;
}

export const ranges = {
  people: { min: 0, max: 10_000, decimals: 0 },
  rate: { min: 0, max: 100_000, decimals: 2 },
  salary: { min: 1, max: 10_000_000, decimals: 2 },
  charges: { min: 0, max: 200, decimals: 1 },
  hours: { min: 1, max: 4_000, decimals: 0 },
  target: { min: 1, max: 1_440, decimals: 0 },
  occurrences: { min: 1, max: 5_000, decimals: 0 },
} satisfies Record<string, Range>;

/** Text of an amount as the user would type it. */
export function typedAmount(cents: number, language: Language) {
  const text = (cents / 100).toFixed(2);
  return language === "fr" ? text.replace(".", ",") : text;
}

/**
 * Read a typed number, with a decimal comma or point. Null when it is not usable.
 * In English, commas followed by three digits separate thousands: 3,500 or 3,500.50.
 */
export function parseNumber(text: string, range: Range, language: Language) {
  const typed = text.replace(/[ \u00a0\u202f]/g, "");
  const thousands = language === "en" && /^[1-9]\d{0,2}(?:,\d{3})+(?:\.\d+)?$/.test(typed);
  const compact = thousands ? typed.replaceAll(",", "") : typed.replace(",", ".");
  const match = /^\d+(?:\.(\d+))?$/.exec(compact);
  if (!match || (match[1]?.length ?? 0) > range.decimals) return null;
  const value = Number(compact);
  return value >= range.min && value <= range.max ? value : null;
}
