/**
 * Stopwatch on wall-clock timestamps: a throttled background tab or a sleeping computer
 * does not lose time, because nothing is accumulated tick by tick.
 */
export interface Stopwatch {
  /** Time measured before the current run. */
  accumulatedMs: number;
  /** Start of the current run, null while paused. */
  startedAt: number | null;
}

export const stopped: Stopwatch = { accumulatedMs: 0, startedAt: null };

export function elapsed(watch: Stopwatch, now: number) {
  if (watch.startedAt === null) return watch.accumulatedMs;
  // A clock moved backwards must not produce a negative run.
  return watch.accumulatedMs + Math.max(0, now - watch.startedAt);
}

/** Amounts follow the displayed duration, which has no fraction of a second. */
export function wholeSeconds(ms: number) {
  return Math.floor(ms / 1000) * 1000;
}

export function start(watch: Stopwatch, now: number): Stopwatch {
  return watch.startedAt === null ? { ...watch, startedAt: now } : watch;
}

/** Adds or removes time, for a stopwatch started late or left running. Never below zero. */
export function shift(watch: Stopwatch, deltaMs: number, now: number): Stopwatch {
  const change = Math.max(deltaMs, -elapsed(watch, now));
  return { ...watch, accumulatedMs: watch.accumulatedMs + change };
}

export function pause(watch: Stopwatch, now: number): Stopwatch {
  return { accumulatedMs: elapsed(watch, now), startedAt: null };
}
