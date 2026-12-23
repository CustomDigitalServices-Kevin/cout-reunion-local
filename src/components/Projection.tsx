import { useState } from "react";
import { annualCents, compareToTarget } from "../core/cost";
import { formatDuration } from "../core/format";
import { parseNumber, ranges } from "../core/input";
import { useLocale } from "../i18n/context";
import { NumberField } from "./NumberField";

const presets = { daily: 220, weekly: 46, biweekly: 23, monthly: 11 };
type Frequency = keyof typeof presets | "custom";
const frequencies: Frequency[] = ["daily", "weekly", "biweekly", "monthly", "custom"];
const MISSING = "...";

interface Props {
  hourlyCents: number | null;
  elapsedMs: number;
  money: (cents: number) => string;
}

function Target({ hourlyCents, elapsedMs, money, minutes }: Props & { minutes: number | null }) {
  const { t } = useLocale();
  if (hourlyCents === null || minutes === null) return null;
  const report = compareToTarget(hourlyCents, elapsedMs, minutes * 60_000);
  const over = report.overtimeMs > 0;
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
          <dd data-testid="gap">
            {money(Math.abs(report.differenceCents))} · {formatDuration(gap)}
          </dd>
        </div>
      </dl>
    </>
  );
}

export function Projection({ hourlyCents, elapsedMs, money }: Props) {
  const { t, language } = useLocale();
  const [target, setTarget] = useState("30");
  const [frequency, setFrequency] = useState<Frequency>("weekly");
  const [custom, setCustom] = useState("12");
  const minutes = parseNumber(target, ranges.target, language);
  const count =
    frequency === "custom" ? parseNumber(custom, ranges.occurrences, language) : presets[frequency];
  function yearly(durationMs: number | null) {
    if (hourlyCents === null || durationMs === null || count === null) return MISSING;
    return money(annualCents(hourlyCents, durationMs, count));
  }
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
        <Target hourlyCents={hourlyCents} elapsedMs={elapsedMs} money={money} minutes={minutes} />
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
            <dd data-testid="annual-target">
              {yearly(minutes === null ? null : minutes * 60_000)}
            </dd>
          </div>
          {elapsedMs > 0 && (
            <div>
              <dt>{t.annualElapsed}</dt>
              <dd data-testid="annual-elapsed">{yearly(elapsedMs)}</dd>
            </div>
          )}
        </dl>
        <p>
          <small>{t.assumption}</small>
        </p>
      </section>
    </div>
  );
}
