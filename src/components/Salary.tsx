import { useState } from "react";
import { type Currency, formatMoney } from "../core/format";
import { parseNumber, ranges, typedAmount } from "../core/input";
import { hourlyFromSalary } from "../core/salary";
import { useLocale } from "../i18n/context";
import { NumberField } from "./NumberField";

interface Props {
  currency: Currency;
  groups: { id: number; name: string }[];
  use: (id: number, rate: string) => void;
}

/** Averages, with their sources in docs/sources.md. The user can change them. */
const averages = {
  fr: { salary: "42000", charges: "48", hours: "1607" },
  en: { salary: "60000", charges: "43", hours: "2080" },
};

/** Few people know an hourly cost, most know a yearly salary. */
export function Salary({ currency, groups, use }: Props) {
  const { t, language } = useLocale();
  const [typed, type] = useState<Partial<(typeof averages)["fr"]>>({});
  const [target, setTarget] = useState<number | null>(null);
  const [used, setUsed] = useState("");
  const values = { ...averages[language], ...typed };
  const chosen = groups.find(({ id }) => id === target) ?? groups[0];
  const read = (kind: keyof typeof values) => parseNumber(values[kind], ranges[kind], language);
  const [salary, charges, hours] = [read("salary"), read("charges"), read("hours")];
  const cents =
    salary === null || charges === null || hours === null
      ? null
      : hourlyFromSalary(salary, charges, hours);
  const field = (kind: keyof typeof values, label: string) => (
    <NumberField
      kind={kind}
      label={label}
      value={values[kind]}
      testId={kind}
      change={(value) => {
        type({ ...typed, [kind]: value });
        setUsed("");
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
      <div className="actions">
        <label>
          {t.salary.target}
          <select
            data-testid="salary-target"
            value={chosen?.id}
            onChange={(event) => {
              setTarget(Number(event.target.value));
              setUsed("");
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
          disabled={cents === null || !chosen}
          onClick={() => {
            if (cents === null || !chosen) return;
            use(chosen.id, typedAmount(cents, language));
            setUsed(t.salary.used.replace("{name}", chosen.name));
          }}
        >
          {t.salary.use}
        </button>
        <span role="status">{used}</span>
      </div>
      <p>
        <small>{t.salary.help}</small>
      </p>
    </details>
  );
}
