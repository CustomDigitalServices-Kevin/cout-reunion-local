import { formatDuration } from "../core/format";
import { rateSince } from "../core/ledger";
import { useLocale } from "../i18n/context";
import type { Meeting } from "../ui/useMeeting";

interface Props {
  meeting: Meeting;
  cost: string;
  perMinute: string;
}

const steps = [-5, -1, 1, 5];

function Adjust({ meeting }: { meeting: Meeting }) {
  const { t } = useLocale();
  return (
    <div role="group" aria-label={t.adjust} className="actions adjust">
      <span aria-hidden="true">{t.adjust}</span>
      {steps.map((minutes) => {
        const sign = minutes > 0 ? "+" : "-";
        return (
          <button
            key={minutes}
            data-testid={"adjust" + String(minutes)}
            disabled={minutes < 0 && meeting.elapsedMs === 0}
            onClick={() => {
              meeting.adjust(minutes * 60_000);
            }}
          >
            {sign + String(Math.abs(minutes))} min
          </button>
        );
      })}
    </div>
  );
}

export function Live({ meeting, cost, perMinute }: Props) {
  const { t } = useLocale();
  const { watch, elapsedMs, toggle, reset, correct, undo } = meeting;
  const since = rateSince(meeting.ledger, elapsedMs);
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
        {meeting.canUndo && (
          <button data-testid="undo" onClick={undo}>
            {t.undo}
          </button>
        )}
        <span role="status" data-testid="state">
          {t.states[state]}
        </span>
      </div>
      <Adjust meeting={meeting} />
      <p>
        <small>{t.adjustHint}</small>
      </p>
      {since > 0 && (
        <p className="rate-change" data-testid="changed">
          {t.changed.replace("{time}", formatDuration(since))}
          <button data-testid="correct" onClick={correct}>
            {t.correct}
          </button>
        </p>
      )}
    </section>
  );
}
