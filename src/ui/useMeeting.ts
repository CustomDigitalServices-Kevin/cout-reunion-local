import { useEffect, useState } from "react";
import { changeRate, type Ledger, openLedger, shorten } from "../core/ledger";
import { elapsed, pause, shift, start, stopped, wholeSeconds } from "../core/stopwatch";

/** Measures the meeting and what it costs. `rate` is null while a field cannot be read. */
export function useMeeting(rate: number | null) {
  const [watch, setWatch] = useState(stopped);
  const [now, setNow] = useState(() => Date.now());
  const [ledger, setLedger] = useState<Ledger>(() => openLedger(rate ?? 0));
  const running = watch.startedAt !== null;
  const elapsedMs = wholeSeconds(elapsed(watch, now));

  // What is already spent stays spent: a new rate applies from now on.
  if (rate !== null && rate !== ledger.rate) {
    setLedger(elapsedMs > 0 ? changeRate(ledger, rate, elapsedMs) : openLedger(rate));
  }

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 250);
    // Closing the tab would lose the running measure: let the browser ask first.
    function confirmLeave(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    window.addEventListener("beforeunload", confirmLeave);
    return () => {
      clearInterval(timer);
      window.removeEventListener("beforeunload", confirmLeave);
    };
  }, [running]);

  const toggle = () => {
    const time = Date.now();
    setNow(time);
    setWatch(running ? pause(watch, time) : start(watch, time));
  };
  const reset = () => {
    setWatch(stopped);
    setLedger(openLedger(ledger.rate));
  };
  const adjust = (deltaMs: number) => {
    const time = Date.now();
    const next = shift(watch, deltaMs, time);
    setNow(time);
    setWatch(next);
    setLedger(shorten(ledger, wholeSeconds(elapsed(next, time))));
  };
  /** The last change was a correction: the current rate applies to the whole meeting. */
  const correct = () => {
    setLedger(openLedger(ledger.rate));
  };
  return { watch, elapsedMs, ledger, toggle, reset, adjust, correct };
}

export type Meeting = ReturnType<typeof useMeeting>;
