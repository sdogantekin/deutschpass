import i18next from "i18next";
import type { Language } from "./language";
import en from "./locales/en.json";
import tr from "./locales/tr.json";

declare module "i18next" {
  interface CustomTypeOptions {
    resources: { translation: typeof en };
  }
}

const i18n = i18next.createInstance();

void i18n.init({
  resources: { tr: { translation: tr }, en: { translation: en } },
  fallbackLng: "en",
  interpolation: { escapeValue: false }, // React already escapes text (D32)
});

// Each call names the language, so never call changeLanguage (D11).
export function getT(language: Language) {
  return i18n.getFixedT(language);
}
