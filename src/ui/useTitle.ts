import { useEffect } from "react";
import { useLocale } from "../i18n/context";

/** Shows the running cost in the browser tab, while the user works in another one. */
export function useTitle(text: string | null) {
  const { t } = useLocale();
  useEffect(() => {
    document.title = text === null ? t.title : text + " | " + t.title;
    return () => {
      document.title = t.title;
    };
  }, [text, t]);
}
