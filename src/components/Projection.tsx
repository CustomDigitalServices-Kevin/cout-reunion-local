import { useState } from "react";
import { formatDuration } from "../core/format";
import { parseNumber, ranges } from "../core/input";
import { perYear, type Recurrence } from "../core/recurrence";
import { useLocale } from "../i18n/context";
import { CopyButton } from "../ui/CopyButton";
import { NumberField } from "./NumberField";
import { Target } from "./Target";
import { Yearly } from "./Yearly";

const MISSING = "...";

interface Props {
  /** Cost of the meeting at a duration, past or to come. Null while a field cannot be read. */
  costAt: (ms: number) => number | null;
  elapsedMs: number;
  money: (cents: number) => string;
  /** The hourly cost of the room moved during the meeting. */
  changed: boolean;
  /** "Team 4", "Management 1". */
  attendees: string[];
}

interface SummaryProps extends Omit<Props, "costAt"> {
  /** Measured duration, or the target before the start. */
  durationMs: number;
  cents: number;
  count: number;
}

function Summary({ elapsedMs, durationMs, cents, count, money, changed, attendees }: SummaryProps) {
  const { t, language } = useLocale();
  const { share } = t;
  const text = [
    share.title,
    (changed ? share.lastAttendees : share.attendees) + " " + attendees.join(", "),
    ...(changed ? [share.changed] : []),
    share.duration + " " + formatDuration(durationMs),
    (elapsedMs > 0 ? share.cost : share.planned) + " " + money(cents),
    share.yearly.replace("{n}", count.toLocaleString(language)) + " " + money(cents * count),
  ].join("\n");
  return (
    <section aria-labelledby="summary">
      <h2 id="summary">
        <span className="step">5</span>
        {share.heading}
      </h2>
      <pre className="summary" data-testid="summary">
        {text}
      </pre>
      <CopyButton text={text} testId="copy" label={share.button} />
    </section>
  );
}

export function Projection({ costAt, ...meeting }: Props) {
  const { elapsedMs, money } = meeting;
  const { t, language } = useLocale();
  const [target, setTarget] = useState("30");
  const [recurrence, setRecurrence] = useState<Recurrence>({ frequency: "weekly", custom: "12" });
  const minutes = parseNumber(target, ranges.target, language);
  const targetMs = minutes === null ? null : minutes * 60_000;
  const planned = targetMs === null ? null : costAt(targetMs);
  const costNow = costAt(elapsedMs);
  const count = perYear(recurrence, language);
  const yearly = (cents: number | null) =>
    cents === null || count === null ? MISSING : money(cents * count);
  const durationMs = elapsedMs > 0 ? elapsedMs : targetMs;
  const cents = elapsedMs > 0 ? costNow : planned;
  return (
    <>
      <div className="columns">
        <section aria-labelledby="comparison">
          <h2 id="comparison">
            <span className="step">3</span>
            {t.comparison}
          </h2>
          <NumberField
            kind="target"
            label={t.target}
            value={target}
            testId="target"
            change={setTarget}
          />
          {targetMs !== null && planned !== null && costNow !== null && (
            <Target {...{ targetMs, targetCents: planned, elapsedMs, costNow, money }} />
          )}
        </section>
        <section aria-labelledby="annual">
          <h2 id="annual">
            <span className="step">4</span>
            {t.annual}
          </h2>
          <Yearly
            recurrence={recurrence}
            change={setRecurrence}
            planned={yearly(planned)}
            measured={elapsedMs > 0 ? yearly(costNow) : null}
          />
        </section>
      </div>
      {durationMs !== null && cents !== null && count !== null && (
        <Summary {...meeting} {...{ durationMs, cents, count }} />
      )}
    </>
  );
}
