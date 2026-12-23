import { useId } from "react";
import { parseNumber, ranges } from "../core/input";
import { useLocale } from "../i18n/context";

interface Props {
  kind: keyof typeof ranges;
  label: string;
  value: string;
  testId: string;
  change: (value: string) => void;
}

export function NumberField({ kind, label, value, testId, change }: Props) {
  const { t, language } = useLocale();
  const errorId = useId();
  const invalid = parseNumber(value, ranges[kind], language) === null;
  return (
    <label>
      {label}
      <input
        type="text"
        inputMode={ranges[kind].decimals ? "decimal" : "numeric"}
        autoComplete="off"
        data-testid={testId}
        value={value}
        aria-invalid={invalid}
        aria-describedby={invalid ? errorId : undefined}
        onChange={(event) => {
          change(event.target.value);
        }}
      />
      {invalid && (
        <span className="field-error" id={errorId}>
          {t.invalid[kind]}
        </span>
      )}
    </label>
  );
}
