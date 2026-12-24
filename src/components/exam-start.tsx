import type { Ref } from "react";
import { Link, useLocation } from "react-router";
import { activeContentLanguage } from "../citizenship/content-language";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { isFirstClick } from "../lib/double-click";
import type { Progress } from "../progress";
import { StateLine } from "./state-line";
import { TranslationToggle } from "./translation-toggle";

const FACTS = ["questions", "time", "pass", "result"] as const;

export function ExamStart({
  progress,
  headingRef,
  onStart,
}: {
  progress: Progress;
  headingRef: Ref<HTMLHeadingElement>;
  onStart: () => void;
}) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const mode = activeContentLanguage(progress.contentLanguage, language);

  return (
    <>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="scroll-mt-4 text-xl font-bold outline-none"
      >
        {t("pages.exam.expect")}
      </h2>
      <ul className="mt-3 list-disc space-y-1 pl-5">
        {FACTS.map((fact) => (
          <li key={fact}>{t(`pages.exam.facts.${fact}`)}</li>
        ))}
        <li>{t("pages.exam.onlyGerman")}</li>
      </ul>
      <TranslationToggle
        isShown={mode !== "de"}
        hideText={t("pages.exam.hideTranslation")}
        showText={t("pages.exam.showTranslation")}
      />
      <div className="mt-4">
        <StateLine />
      </div>
      {progress.attempts.length > 0 && (
        <Link
          to={`/${language}/test/results`}
          className="mt-4 inline-flex min-h-11 items-center text-link underline underline-offset-4"
        >
          {t("pages.exam.history")}
        </Link>
      )}
      {/* Always in view on a phone. See "sticky-bar" in app.css. */}
      <div className="sticky-bar mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line bg-page py-3">
        <p role="status" className="flex-1">
          {t(progress.state ? "pages.exam.ready" : "pages.exam.noState")}
        </p>
        {progress.state && (
          <button
            type="button"
            onClick={(event) => isFirstClick(event) && onStart()}
            className="min-h-12 rounded-xl border-2 border-link px-6 font-bold text-link"
          >
            {t("pages.exam.start")}
          </button>
        )}
      </div>
    </>
  );
}
