import type { Language } from "../i18n/language";
import type { ContentLanguage } from "../progress";

/**
 * The translation follows the page language. Saved is only whether it is
 * hidden: "de" hides it, and all other values show it (D45).
 */
export function activeContentLanguage(
  saved: ContentLanguage | null,
  language: Language,
): ContentLanguage {
  if (saved === "de") return "de";
  return language === "tr" ? "de_tr" : "de_en";
}
