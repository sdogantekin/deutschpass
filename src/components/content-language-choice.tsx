import { useId } from "react";
import { useLocation } from "react-router";
import { track } from "../analytics";
import { chooseContentLanguage } from "../citizenship/actions";
import {
  activeContentLanguage,
  CONTENT_LANGUAGES,
} from "../citizenship/content-language";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { useProgress, type ContentLanguage } from "../progress";

export function ContentLanguageChoice() {
  const t = useT();
  const name = useId();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const progress = useProgress()?.progress;
  const active =
    progress && activeContentLanguage(progress.contentLanguage, language);

  // Browsers do not fire this for the active mode.
  function handleChange(mode: ContentLanguage) {
    chooseContentLanguage(mode);
    track("content_language_mode_changed", { mode });
  }

  return (
    <fieldset disabled={!progress}>
      <legend className="text-lg font-bold">
        {t("contentLanguage.label")}
      </legend>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {CONTENT_LANGUAGES.map((mode) => (
          <label
            key={mode}
            className="flex min-h-12 items-center gap-3 rounded-xl border-2 border-line bg-card px-3 py-2 has-checked:border-link has-checked:font-bold"
          >
            <input
              type="radio"
              name={name}
              value={mode}
              checked={mode === active}
              onChange={() => handleChange(mode)}
              className="size-5 shrink-0 accent-link"
            />
            {t(`contentLanguage.${mode}`)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
