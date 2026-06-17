import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { ar } from "./locales/ar";
import { en } from "./locales/en";

export type Language = "ar" | "en";

i18n.use(initReactI18next).init({
  resources: {
    ar: { translation: ar },
    en: { translation: en },
  },
  lng: "ar",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
  returnNull: false,
});

/** Apply <html dir/lang> for the given language. */
export function applyDirection(lang: Language) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
}

/** Switch language everywhere (i18next + <html>). */
export function setLanguage(lang: Language) {
  void i18n.changeLanguage(lang);
  applyDirection(lang);
}

export default i18n;
