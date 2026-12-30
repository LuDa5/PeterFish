import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import uk from "../i18n/locales/uk.json";
// import en from "../i18n/locales/en.json";
import ru from "../i18n/locales/ru.json";
import pl from "../i18n/locales/pl.json";

export const SUPPORTED_LANGS = [
  "uk",
  "ru",
  // "en",
  "pl",
] as const;
export type SupportedLang = (typeof SUPPORTED_LANGS)[number];

const savedLang =
  typeof window !== "undefined" ? localStorage.getItem("lang") : null;

const initialLang: SupportedLang = SUPPORTED_LANGS.includes(
  savedLang as SupportedLang,
)
  ? (savedLang as SupportedLang)
  : "uk";

i18n.use(initReactI18next).init({
  resources: {
    uk: { translation: uk },
    ru: { translation: ru },
    // en: { translation: en },
    pl: { translation: pl },
  },
  lng: initialLang,
  fallbackLng: "uk",
  interpolation: {
    escapeValue: false,
  },
});

i18n.on("languageChanged", (lng) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("lang", lng);
  }
});

export default i18n;
