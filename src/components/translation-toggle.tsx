import { useRef } from "react";
import { useLocation } from "react-router";
import { chooseContentLanguage } from "../citizenship/actions";
import { activeContentLanguage } from "../citizenship/content-language";
import { languageFromPath } from "../i18n/language";
import { changeAndFocus } from "../lib/change-and-focus";
import { isFirstClick } from "../lib/double-click";

/** Hides or shows the translation of all questions (D45). */
export function TranslationToggle({
  isShown,
  hideText,
  showText,
}: {
  isShown: boolean;
  hideText: string;
  showText: string;
}) {
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const button = useRef<HTMLButtonElement>(null);

  function handleClick() {
    const mode = isShown ? "de" : activeContentLanguage(null, language);
    // Texts above it can change too, so it must stay in view.
    changeAndFocus(() => chooseContentLanguage(mode), button, "nearest");
  }

  return (
    <button
      ref={button}
      type="button"
      onClick={(event) => isFirstClick(event) && handleClick()}
      className="min-h-11 text-left text-sm text-link underline underline-offset-4"
    >
      {isShown ? hideText : showText}
    </button>
  );
}
