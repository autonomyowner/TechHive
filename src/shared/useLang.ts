import { useTranslation } from "react-i18next";
import type { Language } from "../i18n";

/** Current UI language as the narrowed Language union. */
export function useLang(): Language {
  const { i18n } = useTranslation();
  return (i18n.language === "en" ? "en" : "ar") as Language;
}
