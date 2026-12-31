import { frequencies, type Recurrence } from "../core/recurrence";
import { useLocale } from "../i18n/context";
import { NumberField } from "./NumberField";

interface Props {
  recurrence: Recurrence;
  change: (recurrence: Recurrence) => void;
  planned: string;
  /** Null before the stopwatch has measured anything. */
  measured: string | null;
}

export function Yearly({ recurrence, change, planned, measured }: Props) {
  const { t } = useLocale();
  return (
    <>
      <label>
        {t.frequency}
        <select
          data-testid="frequency"
          value={recurrence.frequency}
          onChange={(event) => {
            const frequency = frequencies.find((item) => item === event.target.value);
            if (frequency) change({ ...recurrence, frequency });
          }}
        >
          {frequencies.map((item) => (
            <option key={item} value={item}>
              {t.frequencies[item]}
            </option>
          ))}
        </select>
      </label>
      {recurrence.frequency === "custom" && (
        <NumberField
          kind="occurrences"
          label={t.occurrences}
          value={recurrence.custom}
          testId="occurrences"
          change={(custom) => {
            change({ ...recurrence, custom });
          }}
        />
      )}
      <dl className="figures">
        <div>
          <dt>{t.annualTarget}</dt>
          <dd data-testid="annual-target">{planned}</dd>
        </div>
        {measured !== null && (
          <div>
            <dt>{t.annualElapsed}</dt>
            <dd data-testid="annual-elapsed">{measured}</dd>
          </div>
        )}
      </dl>
      <p>
        <small>{t.assumption}</small>
      </p>
    </>
  );
}
