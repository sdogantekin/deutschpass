import type { Language } from "../i18n/language";
import type { ContentLanguage } from "../progress";
import type { Question } from "./question";

/** The language shown next to the German text, or null for German only. */
export function translationLanguage(mode: ContentLanguage): Language | null {
  if (mode === "de") return null;
  return mode === "de_tr" ? "tr" : "en";
}

/** Undefined if there is none, or if it only repeats the German, like "1" or a name. */
export function translationOf(
  text: Question["text"],
  language: Language | null,
): string | undefined {
  const translation = language ? text[language] : undefined;
  return translation === text.de ? undefined : translation;
}

/** False for a question with only numbers or names. */
export function hasTranslation(
  { text, answers }: Question,
  language: Language,
): boolean {
  return [text, ...answers].some((part) => translationOf(part, language));
}
