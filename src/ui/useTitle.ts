import { useEffect } from "react";
import { useLocale } from "../i18n/context";

/** Names the browser tab, with the running cost for a user who works in another one. */
export function useTitle(text: string | null) {
  const { t } = useLocale();
  useEffect(() => {
    document.title = text === null ? t.title : text + " | " + t.title;
    return () => {
      document.title = t.title;
    };
  }, [text, t]);
}
