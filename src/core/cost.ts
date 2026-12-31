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
