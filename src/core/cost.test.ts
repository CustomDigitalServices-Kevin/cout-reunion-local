import { describe, expect, test } from "vitest";
import { annualCents, compareToTarget, costCents, roomHourlyCents } from "./cost";
import { elapsed, pause, start, stopped, wholeSeconds } from "./stopwatch";

const minute = 60_000;
const room = roomHourlyCents([{ people: 4, hourlyCents: 6_000 }]);

describe("cost", () => {
  test("FICHE: four people at 60 per hour for 30 minutes cost 120, pauses excluded", () => {
    let watch = start(stopped, 0);
    watch = pause(watch, 10 * minute);
    // A 45 minute pause must not count.
    watch = start(watch, 55 * minute);
    const now = 75 * minute;
    expect(elapsed(watch, now)).toBe(30 * minute);
    expect(costCents(room, elapsed(watch, now))).toBe(12_000);
  });

  test("adds groups with different rates", () => {
    const groups = [
      { people: 2, hourlyCents: 4_550 },
      { people: 1, hourlyCents: 12_000 },
      { people: 0, hourlyCents: 99_900 },
    ];
    expect(roomHourlyCents(groups)).toBe(21_100);
    expect(roomHourlyCents([])).toBe(0);
  });

  test("rounds to the cent once, at the end", () => {
    // 100.00 per hour for 20 seconds = 0.5555...
    expect(costCents(10_000, 20_000)).toBe(56);
  });

  test("reports the gap before, at and after the target", () => {
    expect(compareToTarget(room, 15 * minute, 30 * minute)).toEqual({
      targetCents: 12_000,
      differenceCents: -6_000,
      progress: 0.5,
      overtimeMs: 0,
    });
    expect(compareToTarget(room, 30 * minute, 30 * minute).differenceCents).toBe(0);
    expect(compareToTarget(room, 40 * minute, 30 * minute)).toMatchObject({
      differenceCents: 4_000,
      overtimeMs: 10 * minute,
    });
    expect(compareToTarget(room, minute, 0).progress).toBe(0);
  });

  test("projects a weekly meeting over a year", () => {
    expect(annualCents(room, 30 * minute, 46)).toBe(552_000);
  });
});

describe("stopwatch", () => {
  test("measures whole seconds, so the cost matches the displayed duration", () => {
    const watch = start(stopped, 0);
    expect(wholeSeconds(elapsed(watch, 1_800_900))).toBe(1_800_000);
    expect(costCents(room, wholeSeconds(1_800_900))).toBe(12_000);
  });

  test("starting twice keeps the first start, pausing twice keeps the time", () => {
    const watch = start(start(stopped, 1_000), 5_000);
    expect(elapsed(watch, 6_000)).toBe(5_000);
    const paused = pause(watch, 6_000);
    expect(pause(paused, 90_000)).toEqual(paused);
    expect(elapsed(paused, 90_000)).toBe(5_000);
  });

  test("never goes backwards when the system clock is set back", () => {
    expect(elapsed(start({ accumulatedMs: 700, startedAt: null }, 5_000), 1_000)).toBe(700);
  });
});
