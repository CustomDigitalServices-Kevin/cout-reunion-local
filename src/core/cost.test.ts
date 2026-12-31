import { describe, expect, test } from "vitest";
import { costCents, roomHourlyCents } from "./cost";
import { centsAt, changeRate, openLedger, rateSince, resize } from "./ledger";
import { hourlyFromSalary } from "./salary";
import { elapsed, pause, shift, start, stopped, wholeSeconds } from "./stopwatch";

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

  test("turns a yearly salary into an hourly cost", () => {
    // 42,000 x 1.48 / 1,607 = 38.680...
    expect(hourlyFromSalary(42_000, 48, 1_607)).toBe(3_868);
    expect(hourlyFromSalary(60_000, 43, 2_080)).toBe(4_125);
    expect(hourlyFromSalary(1_607, 0, 1_607)).toBe(100);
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

describe("attendees who come and go", () => {
  test("keeps what is spent and applies the new rate from now on", () => {
    // 4 people for 10 minutes, 6 people for 20 minutes, 60 an hour each.
    const ledger = changeRate(openLedger(24_000), 36_000, 10 * minute);
    expect(centsAt(ledger, 10 * minute)).toBe(4_000);
    expect(centsAt(ledger, 30 * minute)).toBe(16_000);
    expect(rateSince(ledger, 30 * minute)).toBe(10 * minute);
    expect(rateSince(changeRate(ledger, 24_000, 10 * minute), 30 * minute)).toBe(0);
  });

  test("everybody leaves, then comes back", () => {
    const empty = changeRate(openLedger(24_000), 0, 10 * minute);
    const back = changeRate(empty, 24_000, 40 * minute);
    expect(centsAt(back, 50 * minute)).toBe(8_000);
  });

  test("takes back the last minutes and gives the same ones again", () => {
    // 4 people for 30 minutes, then 20 people for one minute: 120 + 20.
    const ledger = changeRate(openLedger(24_000), 120_000, 30 * minute);
    const less = resize(ledger, 31 * minute, 26 * minute);
    expect(centsAt(less, 26 * minute)).toBe(10_400);
    expect(rateSince(less, 26 * minute)).toBe(26 * minute);
    expect(centsAt(resize(less, 26 * minute, 31 * minute), 31 * minute)).toBe(14_000);
    // More than what was taken: the rest counts at the current rate.
    expect(centsAt(resize(less, 26 * minute, 32 * minute), 32 * minute)).toBe(16_000);
    expect(centsAt(resize(ledger, 31 * minute, 0), 0)).toBe(0);
  });

  test("a peak taken back leaves nothing behind", () => {
    let ledger = changeRate(openLedger(24_000), 240_000, 50 * minute);
    ledger = changeRate(ledger, 24_000, 60 * minute);
    ledger = resize(ledger, 60 * minute, 55 * minute);
    ledger = resize(ledger, 55 * minute, 50 * minute);
    expect(centsAt(ledger, 50 * minute)).toBe(20_000);
    expect(rateSince(ledger, 50 * minute)).toBe(0);
  });

  test("the cost at a target keeps the past and extends the current rate", () => {
    // 4 people for 20 minutes, then one: 80 + 10 at 30 minutes.
    const left = changeRate(openLedger(24_000), 6_000, 20 * minute);
    expect(centsAt(left, 30 * minute)).toBe(9_000);
    // A target already passed does not move when people join.
    const joined = changeRate(openLedger(24_000), 60_000, 40 * minute);
    expect(centsAt(joined, 30 * minute)).toBe(12_000);
  });

  test("a clock set back never gives a negative cost", () => {
    const ledger = changeRate(openLedger(24_000), 36_000, 10 * minute);
    expect(centsAt(ledger, minute)).toBe(400);
    expect(centsAt(changeRate(ledger, 60_000, 0), 0)).toBe(0);
  });

  test("adds or removes minutes, running or not, never below zero", () => {
    expect(elapsed(shift(stopped, 5 * minute, 0), 0)).toBe(5 * minute);
    const running = start(stopped, 0);
    const less = shift(running, -5 * minute, 2 * minute);
    expect(elapsed(less, 2 * minute)).toBe(0);
    expect(elapsed(less, 3 * minute)).toBe(minute);
    expect(elapsed(shift(running, minute, 2 * minute), 3 * minute)).toBe(4 * minute);
  });
});

test("any sequence matches a list of seconds, one rate each", () => {
  let seed = 7;
  const draw = (limit: number) => {
    seed = (seed * 48_271) % 2_147_483_647;
    return seed % limit;
  };
  for (let run = 0; run < 300; run++) {
    let rate = draw(500_000);
    let ledger = openLedger(rate);
    let [seconds, removed]: [number[], number[]] = [[], []];
    const pass = (count: number) => {
      seconds.push(...Array.from({ length: count }, () => rate));
    };
    for (let step = 0; step < 15; step++) {
      const [before, size] = [seconds.length, draw(400)];
      const action = draw(4);
      if (action === 0) {
        rate = draw(4) ? draw(500_000) : 0;
        ledger = changeRate(ledger, rate, before * 1000);
        removed = [];
      } else if (action === 1) {
        const kept = Math.max(0, before - size);
        removed = [...seconds.slice(kept), ...removed];
        seconds = seconds.slice(0, kept);
        ledger = resize(ledger, before * 1000, kept * 1000);
      } else if (action === 2) {
        seconds.push(...removed.slice(0, size));
        removed = removed.slice(size);
        pass(before + size - seconds.length);
        ledger = resize(ledger, before * 1000, (before + size) * 1000);
      } else pass(size);
      const total = seconds.reduce((sum, value) => sum + value, 0);
      expect(centsAt(ledger, seconds.length * 1000)).toBe(Math.round(total / 3600));
    }
  }
});
