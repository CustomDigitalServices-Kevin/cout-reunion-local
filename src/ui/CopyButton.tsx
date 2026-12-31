import { useEffect, useState } from "react";
import { useLocale } from "../i18n/context";

interface Props {
  text: string;
  testId: string;
  label?: string;
}

export function CopyButton({ text, testId, label }: Props) {
  const { t } = useLocale();
  const [result, setResult] = useState<{ ok: boolean } | null>(null);
  // The text changes every second during a meeting: the message lasts long enough to be read.
  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => {
      setResult(null);
    }, 6_000);
    return () => {
      clearTimeout(timer);
    };
  }, [result]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult({ ok: true });
    } catch {
      setResult({ ok: false });
    }
  }
  return (
    <span className="copy">
      <button data-testid={testId} disabled={!text} onClick={() => void copy()}>
        {label ?? t.shell.copy}
      </button>
      <span role="status">{result && (result.ok ? t.shell.copied : t.shell.copyFailed)}</span>
    </span>
  );
}
