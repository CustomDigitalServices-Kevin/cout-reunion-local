import { useRef } from "react";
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
  const main = useRef<HTMLButtonElement>(null);
  /** For the buttons that go away once used: the keyboard would lose its place. */
  const thenFocusMain = (action: () => void) => () => {
    action();
    main.current?.focus();
  };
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
        <button
          ref={main}
          className="primary"
          data-testid="toggle"
          onKeyDown={(event) => {
            // A key still held down after "Reset" would start again and lose the way back.
            if (event.repeat) event.preventDefault();
          }}
          onClick={(event) => {
            // The second click of a double click would stop what the first one started.
            if (event.detail < 2) toggle();
          }}
        >
          {running ? t.pause : idle ? t.start : t.resume}
        </button>
        <button data-testid="reset" disabled={idle} onClick={thenFocusMain(reset)}>
          {t.reset}
        </button>
        {meeting.canUndo && (
          <button data-testid="undo" onClick={thenFocusMain(undo)}>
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
      <div {...(since > 0 && { className: "rate-change", "data-testid": "changed" })}>
        <span role="status">{since > 0 && t.changed.replace("{time}", formatDuration(since))}</span>
        {since > 0 && (
          <button data-testid="correct" onClick={thenFocusMain(correct)}>
            {t.correct}
          </button>
        )}
      </div>
    </section>
  );
}
