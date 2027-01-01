import { chooseContentLanguage } from "../../src/citizenship/actions";
import { activeContentLanguage } from "../../src/citizenship/content-language";
import { translationLanguage } from "../../src/citizenship/translation";
import { useLanguage } from "../../src/i18n";
import { useProgress } from "../../src/progress";

/** The language shown next to the German questions, null if hidden, and a switch for it (D45). */
export function useTranslation() {
  const language = useLanguage();
  const saved = useProgress()?.progress.contentLanguage ?? null;
  const translateTo = translationLanguage(activeContentLanguage(saved, language));

  return {
    translateTo,
    toggleTranslation: () =>
      chooseContentLanguage(translateTo ? "de" : activeContentLanguage(null, language)),
  };
}
