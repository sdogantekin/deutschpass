import { useRef } from "react";
import { useLocation } from "react-router";
import type { Question } from "../citizenship/question";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { isFirstClick } from "../lib/double-click";

/** The picture of a question, with a full-screen view for small details. */
export function QuestionImage({ question }: { question: Question }) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const dialog = useRef<HTMLDialogElement>(null);

  const name = t("question.image.name", { number: question.number });
  const image = {
    src: `/images/questions/${question.image}`,
    alt: question.imageAlt?.[language] ?? name, // page language (D20)
  };

  return (
    <div className="relative mt-5 max-w-md">
      {/* The square keeps the space while loading. White, because the pictures are. */}
      <img
        {...image}
        className="aspect-square w-full rounded-xl border-2 border-line bg-white object-contain p-2 text-black"
      />
      {/* after: makes the picture part of the button. */}
      <button
        type="button"
        // Not for the second click of a double click on "Next", as for the answers.
        onClick={(event) => isFirstClick(event) && dialog.current?.showModal()}
        className="mt-2 min-h-11 rounded-xl border-2 border-link px-4 font-bold text-link after:absolute after:inset-0"
      >
        {t("question.image.enlarge")}
      </button>
      <dialog
        ref={dialog}
        aria-label={name}
        className="fixed inset-0 h-dvh max-h-none w-full max-w-none flex-col bg-page pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] text-ink open:flex"
      >
        <div className="p-3">
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="min-h-11 rounded-xl border-2 border-link px-4 font-bold text-link"
          >
            {t("question.image.close")}
          </button>
        </div>
        {/* Focusable, so that the arrow keys can scroll it. Always on white, so
            the outline has the light mode color in dark mode too. */}
        <div
          role="region"
          aria-label={t("question.image.enlarged")}
          tabIndex={0}
          className="min-h-0 flex-1 overflow-auto overscroll-contain bg-white -outline-offset-4 outline-[#a3262a]"
        >
          <img {...image} className="w-[800px] max-w-none text-black" />
        </div>
      </dialog>
    </div>
  );
}
