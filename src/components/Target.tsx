import { formatDuration } from "../core/format";
import { useLocale } from "../i18n/context";

interface Props {
  targetMs: number;
  targetCents: number;
  elapsedMs: number;
  costNow: number;
  money: (cents: number) => string;
}

export function Target({ targetMs, targetCents, elapsedMs, costNow, money }: Props) {
  const { t } = useLocale();
  const over = elapsedMs > targetMs;
  const tone = over ? "over" : "";
  return (
    <>
      <progress
        aria-label={t.progress}
        data-testid="progress"
        max={1}
        value={Math.min(1, elapsedMs / targetMs)}
      />
      <dl className="figures">
        <div>
          <dt>{t.targetCost}</dt>
          <dd data-testid="target-cost">{money(targetCents)}</dd>
        </div>
        <div className={tone}>
          <dt>{over ? t.over : t.under}</dt>
          <dd data-testid="gap">{formatDuration(Math.abs(targetMs - elapsedMs))}</dd>
        </div>
        {elapsedMs > 0 && (
          <div className={tone}>
            <dt>{over ? t.overCost : t.underCost}</dt>
            <dd data-testid="difference">{money(Math.abs(targetCents - costNow))}</dd>
          </div>
        )}
      </dl>
    </>
  );
}
