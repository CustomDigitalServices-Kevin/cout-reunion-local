import { formatDuration } from "../core/format";
import type { Stopwatch } from "../core/stopwatch";
import { useLocale } from "../i18n/context";

interface Props {
  watch: Stopwatch;
  elapsedMs: number;
  cost: string;
  perMinute: string;
  toggle: () => void;
  reset: () => void;
}

export function Live({ watch, elapsedMs, cost, perMinute, toggle, reset }: Props) {
  const { t } = useLocale();
  const running = watch.startedAt !== null;
  const idle = !running && watch.accumulatedMs === 0;
  const state = running ? "running" : idle ? "idle" : "paused";
  return (
    <section aria-labelledby="live" className="live">
      <h2 id="live">
        <span className="step">2</span>
        {t.live}
      </h2>
      <dl className="figures">
        <div>
          <dt>{t.cost}</dt>
          <dd className="big" data-testid="cost">
            {cost}
          </dd>
        </div>
        <div>
          <dt>{t.elapsed}</dt>
          <dd className="big" data-testid="elapsed">
            {formatDuration(elapsedMs)}
          </dd>
        </div>
        <div>
          <dt>{t.perMinute}</dt>
          <dd data-testid="per-minute">{perMinute}</dd>
        </div>
      </dl>
      <div className="actions">
        <button className="primary" data-testid="toggle" onClick={toggle}>
          {running ? t.pause : idle ? t.start : t.resume}
        </button>
        <button data-testid="reset" disabled={idle} onClick={reset}>
          {t.reset}
        </button>
        <span role="status" data-testid="state">
          {t.states[state]}
        </span>
      </div>
    </section>
  );
}
