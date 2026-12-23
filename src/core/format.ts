import type { Language } from "../i18n/language";

export const currencies = ["EUR", "USD", "GBP", "CAD", "CHF"] as const;
export type Currency = (typeof currencies)[number];

export function formatMoney(cents: number, currency: Currency, language: Language) {
  return new Intl.NumberFormat(language === "fr" ? "fr-FR" : "en-US", {
    style: "currency",
    currency,
  }).format(cents / 100);
}

export function formatDuration(ms: number) {
  const seconds = Math.floor(ms / 1000);
  const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  return parts.map((part) => String(part).padStart(2, "0")).join(":");
}
