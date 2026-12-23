import type { Language } from "../i18n/language";
import type { ContentLanguage } from "../progress";

export const CONTENT_LANGUAGES = [
  "de",
  "de_tr",
  "de_en",
] as const satisfies ContentLanguage[];

/** The saved choice, or the default for the page language if there is none (D21). */
export function activeContentLanguage(
  saved: ContentLanguage | null,
  language: Language,
): ContentLanguage {
  return saved ?? (language === "tr" ? "de_tr" : "de_en");
}
