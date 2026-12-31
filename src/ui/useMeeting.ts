import { useEffect, useState } from "react";
import { changeRate, type Ledger, openLedger, resize } from "../core/ledger";
import {
  elapsed,
  pause,
  shift,
  start,
  type Stopwatch,
  stopped,
  wholeSeconds,
} from "../core/stopwatch";

interface Session {
  watch: Stopwatch;
  ledger: Ledger;
}

/** Closing or reloading the tab would lose the measure: let the browser ask first. */
function useLeaveConfirmation(active: boolean) {
  useEffect(() => {
    if (!active) return;
    function confirmLeave(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    window.addEventListener("beforeunload", confirmLeave);
    return () => {
      window.removeEventListener("beforeunload", confirmLeave);
    };
  }, [active]);
}

/** Measures the meeting and what it costs. `rate` is null while a field cannot be read. */
export function useMeeting(rate: number | null) {
  const [session, setSession] = useState<Session>(() => ({
    watch: stopped,
    ledger: openLedger(rate ?? 0),
  }));
  /** State before the last action that erases something. */
  const [erased, setErased] = useState<Session | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const { watch, ledger } = session;
  const running = watch.startedAt !== null;
  const elapsedMs = wholeSeconds(elapsed(watch, now));

  // What is already spent stays spent: a new rate applies from now on.
  if (rate !== null && rate !== ledger.rate) {
    setSession({ watch, ledger: changeRate(ledger, rate, elapsedMs) });
    setErased(null);
  }

  useLeaveConfirmation(running || elapsedMs > 0);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 250);
    return () => {
      clearInterval(timer);
    };
  }, [running]);

  function update(next: Session, time: number, previous: Session | null = null) {
    setNow(time);
    setSession(next);
    setErased(previous);
  }
  const toggle = () => {
    const time = Date.now();
    update({ watch: running ? pause(watch, time) : start(watch, time), ledger }, time);
  };
  const reset = () => {
    update({ watch: stopped, ledger: openLedger(ledger.rate) }, Date.now(), session);
  };
  const adjust = (deltaMs: number) => {
    const time = Date.now();
    const next = shift(watch, deltaMs, time);
    const [from, to] = [watch, next].map((item) => wholeSeconds(elapsed(item, time)));
    if (from === undefined || to === undefined || from === to) return;
    update({ watch: next, ledger: resize(ledger, from, to) }, time);
  };
  /** The current rate applies to the whole meeting, as if nothing had changed. */
  const correct = () => {
    update({ watch, ledger: openLedger(ledger.rate) }, Date.now(), session);
  };
  const undo = () => {
    if (erased) update(erased, Date.now());
  };
  return {
    watch,
    ledger,
    elapsedMs,
    canUndo: erased !== null,
    toggle,
    reset,
    adjust,
    correct,
    undo,
  };
}

export type Meeting = ReturnType<typeof useMeeting>;
