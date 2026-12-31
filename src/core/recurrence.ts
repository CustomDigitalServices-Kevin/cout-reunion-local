import type { Language } from "../i18n/language";
import { parseNumber, ranges } from "./input";

const presets = { daily: 220, weekly: 46, biweekly: 23, monthly: 11 };
export const frequencies = ["daily", "weekly", "biweekly", "monthly", "custom"] as const;

export interface Recurrence {
  frequency: (typeof frequencies)[number];
  custom: string;
}

/** Meetings per year, null when the typed number cannot be read. */
export function perYear({ frequency, custom }: Recurrence, language: Language) {
  return frequency === "custom"
    ? parseNumber(custom, ranges.occurrences, language)
    : presets[frequency];
}
