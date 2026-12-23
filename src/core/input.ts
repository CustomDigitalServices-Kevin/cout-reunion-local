export interface Range {
  min: number;
  max: number;
  decimals: number;
}

export const ranges = {
  people: { min: 0, max: 10_000, decimals: 0 },
  rate: { min: 0, max: 100_000, decimals: 2 },
  target: { min: 1, max: 1_440, decimals: 0 },
  occurrences: { min: 1, max: 5_000, decimals: 0 },
} satisfies Record<string, Range>;

/** Read a typed number, with a decimal comma or point. Null when it is not usable. */
export function parseNumber(text: string, range: Range) {
  const compact = text.replace(/[ \u00a0\u202f]/g, "").replace(",", ".");
  const match = /^\d+(?:\.(\d+))?$/.exec(compact);
  if (!match || (match[1]?.length ?? 0) > range.decimals) return null;
  const value = Number(compact);
  return value >= range.min && value <= range.max ? value : null;
}
