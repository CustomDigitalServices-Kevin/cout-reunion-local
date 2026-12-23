export interface Group {
  people: number;
  /** Cost of one person for one hour, in cents. */
  hourlyCents: number;
}

const HOUR = 3_600_000;

/** Cost of the whole room for one hour, in cents. */
export function roomHourlyCents(groups: readonly Group[]) {
  return groups.reduce((total, group) => total + group.people * group.hourlyCents, 0);
}

export function costCents(hourlyCents: number, durationMs: number) {
  return Math.round((hourlyCents * durationMs) / HOUR);
}

export interface TargetReport {
  targetCents: number;
  /** Positive once the meeting costs more than planned. */
  differenceCents: number;
  /** Share of the target duration already used, 1 = target reached. */
  progress: number;
  overtimeMs: number;
}

export function compareToTarget(
  hourlyCents: number,
  elapsedMs: number,
  targetMs: number,
): TargetReport {
  const targetCents = costCents(hourlyCents, targetMs);
  return {
    targetCents,
    differenceCents: costCents(hourlyCents, elapsedMs) - targetCents,
    progress: targetMs > 0 ? elapsedMs / targetMs : 0,
    overtimeMs: Math.max(0, elapsedMs - targetMs),
  };
}

export function annualCents(hourlyCents: number, durationMs: number, meetingsPerYear: number) {
  return costCents(hourlyCents, durationMs) * meetingsPerYear;
}
