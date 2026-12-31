/**
 * What the meeting has cost while its attendees change. The part already spent keeps the rate it
 * was spent at; the current rate applies from `since`.
 */
export interface Ledger {
  /** Cost of the closed part, in cents per hour multiplied by milliseconds. */
  spent: number;
  /** Measured duration at which the current rate starts. */
  since: number;
  /** Cost of the room for one hour, in cents. */
  rate: number;
}

const HOUR = 3_600_000;

export const openLedger = (rate: number): Ledger => ({ spent: 0, since: 0, rate });

export function ledgerCents({ spent, since, rate }: Ledger, elapsedMs: number) {
  return Math.round((spent + rate * (elapsedMs - since)) / HOUR);
}

/** The new rate applies from now on. */
export function changeRate(ledger: Ledger, rate: number, elapsedMs: number): Ledger {
  if (rate === ledger.rate) return ledger;
  const { spent, since } = ledger;
  return { spent: spent + ledger.rate * (elapsedMs - since), since: elapsedMs, rate };
}

/** Time taken back beyond the last change is taken from the closed part, in proportion. */
export function shorten(ledger: Ledger, elapsedMs: number): Ledger {
  const { spent, since } = ledger;
  if (elapsedMs >= since) return ledger;
  return { ...ledger, spent: spent * (elapsedMs / since), since: elapsedMs };
}
