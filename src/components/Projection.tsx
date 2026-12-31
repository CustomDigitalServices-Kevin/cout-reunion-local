import { useState } from "react";
import { compareToTarget, costCents } from "../core/cost";
import { formatDuration } from "../core/format";
import { parseNumber, ranges } from "../core/input";
import { useLocale } from "../i18n/context";
import { CopyButton } from "../ui/CopyButton";
import { NumberField } from "./NumberField";

const presets = { daily: 220, weekly: 46, biweekly: 23, monthly: 11 };
type Frequency = keyof typeof presets | "custom";
const frequencies: Frequency[] = ["daily", "weekly", "biweekly", "monthly", "custom"];
const MISSING = "...";

interface Props {
  hourlyCents: number | null;
  /** Cost of the measured duration, whatever changed on the way. */
  costNow: number | null;
  elapsedMs: number;
  money: (cents: number) => string;
  /** "Team 4", "Management 1". */
  attendees: string[];
}

type TargetProps = Omit<Props, "attendees"> & { minutes: number | null };

function Target({ hourlyCents, costNow, elapsedMs, money, minutes }: TargetProps) {
  const { t } = useLocale();
  if (hourlyCents === null || costNow === null || minutes === null) return null;
  const report = compareToTarget(hourlyCents, elapsedMs, minutes * 60_000);
  const over = report.overtimeMs > 0;
  const difference = costNow - report.targetCents;
  const gap = Math.abs(minutes * 60_000 - elapsedMs);
  return (
    <>
      <progress
        aria-label={t.progress}
        data-testid="progress"
        max={1}
        value={Math.min(1, report.progress)}
      />
      <dl className="figures">
        <div>
          <dt>{t.targetCost}</dt>
          <dd data-testid="target-cost">{money(report.targetCents)}</dd>
        </div>
        <div className={over ? "over" : ""}>
          <dt>{over ? t.over : t.under}</dt>
          <dd data-testid="gap">{formatDuration(gap)}</dd>
        </div>
        {elapsedMs > 0 && (
          <div className={difference > 0 ? "over" : ""}>
            <dt>{t.difference}</dt>
            <dd data-testid="difference">{(difference > 0 ? "+" : "") + money(difference)}</dd>
          </div>
        )}
      </dl>
    </>
  );
}

export function Projection(props: Props) {
  const { hourlyCents, costNow, elapsedMs, money, attendees } = props;
  const { t, language } = useLocale();
  const [target, setTarget] = useState("30");
  const [frequency, setFrequency] = useState<Frequency>("weekly");
  const [custom, setCustom] = useState("12");
  const minutes = parseNumber(target, ranges.target, language);
  const count =
    frequency === "custom" ? parseNumber(custom, ranges.occurrences, language) : presets[frequency];
  const planned =
    hourlyCents === null || minutes === null ? null : costCents(hourlyCents, minutes * 60_000);
  const yearly = (cents: number | null) =>
    cents === null || count === null ? MISSING : money(cents * count);
  const measured = elapsedMs > 0;
  const cost = measured ? costNow : planned;
  const summary =
    cost === null || minutes === null || count === null
      ? ""
      : [
          t.share.title,
          t.share.attendees + " " + attendees.join(", "),
          t.share.duration +
            " " +
            (measured ? formatDuration(elapsedMs) : formatDuration(minutes * 60_000)),
          (measured ? t.share.cost : t.share.planned) + " " + money(cost),
          t.share.yearly.replace("{n}", count.toLocaleString(language)) + " " + money(cost * count),
        ].join("\n");
  return (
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
        <Target
          hourlyCents={hourlyCents}
          costNow={costNow}
          elapsedMs={elapsedMs}
          money={money}
          minutes={minutes}
        />
      </section>
      <section aria-labelledby="annual">
        <h2 id="annual">
          <span className="step">4</span>
          {t.annual}
        </h2>
        <label>
          {t.frequency}
          <select
            data-testid="frequency"
            value={frequency}
            onChange={(event) => {
              const next = frequencies.find((item) => item === event.target.value);
              if (next) setFrequency(next);
            }}
          >
            {frequencies.map((item) => (
              <option key={item} value={item}>
                {t.frequencies[item]}
              </option>
            ))}
          </select>
        </label>
        {frequency === "custom" && (
          <NumberField
            kind="occurrences"
            label={t.occurrences}
            value={custom}
            testId="occurrences"
            change={setCustom}
          />
        )}
        <dl className="figures">
          <div>
            <dt>{t.annualTarget}</dt>
            <dd data-testid="annual-target">{yearly(planned)}</dd>
          </div>
          {elapsedMs > 0 && (
            <div>
              <dt>{t.annualElapsed}</dt>
              <dd data-testid="annual-elapsed">{yearly(costNow)}</dd>
            </div>
          )}
        </dl>
        <p>
          <small>{t.assumption}</small>
        </p>
        <CopyButton text={summary} testId="copy" label={t.share.button} />
      </section>
    </div>
  );
}
