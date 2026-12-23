import { useEffect, useState } from "react";
import { elapsed, pause, start, stopped, wholeSeconds } from "../core/stopwatch";

export function useStopwatch() {
  const [watch, setWatch] = useState(stopped);
  const [now, setNow] = useState(() => Date.now());
  const running = watch.startedAt !== null;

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
  };
  return { watch, elapsedMs: wholeSeconds(elapsed(watch, now)), toggle, reset };
}
