/** A stretch of the meeting during which the hourly cost of the room did not move. */
interface Period {
  ms: number;
  /** Cost of the room for one hour, in cents. */
  rate: number;
}

/** What the meeting has cost while its attendees change: each minute keeps the rate it was spent at. */
export interface Ledger {
  /** Periods already over, oldest first. The time measured after them is spent at `rate`. */
  closed: Period[];
  /** Minutes taken back, next one to restore first, so that adding them again cancels the change. */
  removed: Period[];
  rate: number;
}

const HOUR = 3_600_000;

export const openLedger = (rate: number): Ledger => ({ closed: [], removed: [], rate });

const lasting = (periods: readonly Period[]) => periods.reduce((total, { ms }) => total + ms, 0);

/** Splits periods after `ms`. */
function cut(periods: readonly Period[], ms: number) {
  const [before, after]: [Period[], Period[]] = [[], []];
  let left = ms;
  for (const period of periods) {
    const kept = Math.min(left, period.ms);
    if (kept > 0) before.push({ ...period, ms: kept });
    if (period.ms > kept) after.push({ ...period, ms: period.ms - kept });
    left -= kept;
  }
  return { before, after };
}

/** Every period of a meeting that lasts `ms`: the current rate fills what is not closed. */
function periodsUntil({ closed, rate }: Ledger, ms: number) {
  return cut([...closed, { ms: Math.max(0, ms - lasting(closed)), rate }], ms).before;
}

/** Cost of the meeting at a given duration, past or still to come. */
export function centsAt(ledger: Ledger, ms: number) {
  const total = periodsUntil(ledger, ms).reduce((sum, period) => sum + period.ms * period.rate, 0);
  return Math.round(total / HOUR);
}

/** The new rate applies from now on. */
export function changeRate(ledger: Ledger, rate: number, elapsedMs: number): Ledger {
  return { closed: periodsUntil(ledger, elapsedMs), removed: [], rate };
}

/** The duration was corrected by hand. The last minutes go first, and come back first. */
export function resize(ledger: Ledger, elapsedMs: number, nextMs: number): Ledger {
  const periods = periodsUntil(ledger, elapsedMs);
  if (nextMs < elapsedMs) {
    const { before, after } = cut(periods, nextMs);
    return { ...ledger, closed: before, removed: [...after, ...ledger.removed] };
  }
  const { before, after } = cut(ledger.removed, nextMs - elapsedMs);
  return { ...ledger, closed: [...periods, ...before], removed: after };
}

/** Duration from which the current rate applies without a break, 0 when it never changed. */
export function rateSince(ledger: Ledger, elapsedMs: number) {
  let [since, total] = [0, 0];
  for (const { ms, rate } of periodsUntil(ledger, elapsedMs)) {
    total += ms;
    if (rate !== ledger.rate) since = total;
  }
  return since;
}
