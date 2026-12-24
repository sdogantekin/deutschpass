import { useId, useRef, useState } from "react";
import { useLocation } from "react-router";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { changeAndFocus } from "../lib/change-and-focus";
import { useProgress } from "../progress";
import { StateChoice } from "./state-choice";

/** The chosen state in one line, or the select if there is none (D48). */
export function StateLine() {
  const t = useT();
  const id = useId();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const progress = useProgress()?.progress;
  const select = useRef<HTMLSelectElement>(null);
  const [isOpen, setOpen] = useState(false);

  // It stays open after a choice: with a keyboard, every arrow key can be one.
  if (progress && !progress.state && !isOpen) setOpen(true);
  if (isOpen) {
    return (
      <div className="pt-2">
        <StateChoice selectRef={select} />
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4">
      <p id={id} className="wrap-anywhere">
        {t("stateChoice.label")}:{" "}
        {progress?.state ? (
          // The Turkish texts use the German names.
          <strong lang={language === "tr" ? "de" : undefined}>
            {t(`states.${progress.state}`)}
          </strong>
        ) : (
          t("stateChoice.loading")
        )}
      </p>
      <button
        type="button"
        disabled={!progress}
        aria-describedby={id}
        onClick={() => changeAndFocus(() => setOpen(true), select, "nearest")}
        className="min-h-11 text-link underline underline-offset-4"
      >
        {t("stateChoice.change")}
      </button>
    </div>
  );
}
