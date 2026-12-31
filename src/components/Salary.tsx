import { useState } from "react";
import { type Currency, formatMoney } from "../core/format";
import { parseNumber, ranges, typedAmount } from "../core/input";
import { hourlyFromSalary } from "../core/salary";
import { useLocale } from "../i18n/context";
import { NumberField } from "./NumberField";

interface Props {
  currency: Currency;
  groups: { id: number; name: string; rate: string }[];
  use: (id: number, rate: string) => void;
}

/** French and US averages, with their sources in docs/sources.md. The user can change them. */
const averages = {
  fr: { salary: "44300", charges: "48", hours: "1607" },
  en: { salary: "69770", charges: "43", hours: "2080" },
};

/** Few people know an hourly cost, most know a yearly salary. */
export function Salary({ currency, groups, use }: Props) {
  const { t, language } = useLocale();
  // Like the currency, the country is the one of the first language: a switch converts nothing.
  const [country] = useState(language);
  const [values, setValues] = useState(averages[country]);
  const [target, setTarget] = useState<number | null>(null);
  const [used, setUsed] = useState<{ id: number; rate: string } | null>(null);
  const chosen = groups.find(({ id }) => id === target) ?? groups[0];
  const read = (kind: keyof typeof values) => parseNumber(values[kind], ranges[kind], language);
  const [salary, charges, hours] = [read("salary"), read("charges"), read("hours")];
  const cents =
    salary === null || charges === null || hours === null
      ? null
      : hourlyFromSalary(salary, charges, hours);
  const tooHigh = cents !== null && cents > ranges.rate.max * 100;
  const applied = groups.find(({ id, rate }) => id === used?.id && rate === used.rate);
  const field = (kind: keyof typeof values, label: string) => (
    <NumberField
      kind={kind}
      label={label}
      value={values[kind]}
      testId={kind}
      change={(value) => {
        setValues({ ...values, [kind]: value });
        setUsed(null);
      }}
    />
  );
  return (
    <details className="salary">
      <summary data-testid="salary-open">{t.salary.title}</summary>
      <div className="group">
        {field("salary", t.salary.gross + " (" + currency + ")")}
        {field("charges", t.salary.charges)}
        {field("hours", t.salary.hours)}
      </div>
      <p>
        {t.salary.result}{" "}
        <strong data-testid="salary-result">
          {cents === null ? "..." : formatMoney(cents, currency, language)}
        </strong>
      </p>
      {tooHigh && <p className="field-error">{t.invalid.rate}</p>}
      <div className="actions">
        <label>
          {t.salary.target}
          <select
            data-testid="salary-target"
            value={chosen?.id}
            onChange={(event) => {
              setTarget(Number(event.target.value));
              setUsed(null);
            }}
          >
            {groups.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <button
          data-testid="salary-use"
          disabled={cents === null || tooHigh || !chosen}
          onClick={() => {
            if (cents === null || !chosen) return;
            const rate = typedAmount(cents, language);
            use(chosen.id, rate);
            setUsed({ id: chosen.id, rate });
          }}
        >
          {t.salary.use}
        </button>
        <span role="status">{applied && t.salary.used.replace("{name}", () => applied.name)}</span>
      </div>
      <p>
        <small>{t.salary.help[country]}</small>
      </p>
    </details>
  );
}
