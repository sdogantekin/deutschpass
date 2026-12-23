import { useId, useRef, type SubmitEvent } from "react";
import { flushSync } from "react-dom";
import { useLocation } from "react-router";
import { activeContentLanguage } from "../citizenship/content-language";
import type { Question } from "../citizenship/question";
import { questionsFor } from "../citizenship/questions";
import {
  chooseStudyScope,
  goToStudyQuestion,
  useStudyPlace,
} from "../citizenship/study-place";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import type { Progress } from "../progress";
import { QuestionView } from "./question-view";
import { StateChoice } from "./state-choice";

const SCOPES = ["general", "state"] as const;

/** Browses the questions one at a time. Reading them saves nothing (D23). */
export function StudyQuestions({
  catalog,
  progress,
}: {
  catalog: Question[];
  progress: Progress;
}) {
  const t = useT();
  const { scope, positions } = useStudyPlace();
  const questions = questionsFor(catalog, progress.state).filter(
    (question) => question.scope === scope,
  );

  return (
    <>
      <ScopeChoice scope={scope} />
      {scope === "state" && (
        <div className="mt-6">
          <StateChoice />
        </div>
      )}
      {questions.length > 0 ? (
        <Browser
          questions={questions}
          position={positions[scope]}
          savedLanguage={progress.contentLanguage}
        />
      ) : (
        <p className="mt-6">{t("pages.study.noState")}</p>
      )}
    </>
  );
}

function ScopeChoice({ scope }: { scope: Question["scope"] }) {
  const t = useT();
  const name = useId();

  return (
    <fieldset>
      <legend className="text-lg font-bold">{t("pages.study.scope")}</legend>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {SCOPES.map((option) => (
          <label
            key={option}
            className="flex min-h-12 items-center gap-3 rounded-xl border-2 border-line bg-card px-3 py-2 has-checked:border-link has-checked:font-bold"
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={option === scope}
              onChange={() => chooseStudyScope(option)}
              className="size-5 shrink-0 accent-link"
            />
            {t(`pages.study.scopes.${option}`)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Browser({
  questions,
  position,
  savedLanguage,
}: {
  questions: Question[];
  position: number;
  savedLanguage: Progress["contentLanguage"];
}) {
  const t = useT();
  const id = useId();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const heading = useRef<HTMLHeadingElement>(null);
  const question = questions[position];

  function show(to: number) {
    // The new question must be on the page before it gets focus.
    flushSync(() => goToStudyQuestion(to));
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView();
  }

  function handleJump(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    show(Number(new FormData(event.currentTarget).get("position")));
  }

  const button =
    "min-h-12 flex-1 rounded-xl border-2 border-link px-4 py-2 font-bold text-link disabled:border-line disabled:text-muted";

  return (
    <>
      <div className="mt-8">
        <QuestionView
          question={question}
          label={t("question.position", {
            number: position + 1,
            total: questions.length,
          })}
          contentLanguage={activeContentLanguage(savedLanguage, language)}
          headingRef={heading}
        />
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={position === 0}
          onClick={() => show(position - 1)}
          className={button}
        >
          {t("pages.study.previous")}
        </button>
        <button
          type="button"
          disabled={position === questions.length - 1}
          onClick={() => show(position + 1)}
          className={button}
        >
          {t("pages.study.next")}
        </button>
      </div>
      {/* The key resets the select when the question changes. */}
      <form
        key={question.id}
        onSubmit={handleJump}
        className="mt-6 flex flex-wrap items-center gap-3"
      >
        <label htmlFor={id} className="font-bold">
          {t("pages.study.goTo")}
        </label>
        <select
          id={id}
          name="position"
          defaultValue={position}
          className="min-h-12 min-w-24 rounded-xl border-2 border-muted bg-card px-3 text-base text-ink"
        >
          {questions.map(({ id, number }, index) => (
            <option key={id} value={index}>
              {number}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="min-h-12 rounded-xl border-2 border-link px-4 font-bold text-link"
        >
          {t("pages.study.go")}
        </button>
      </form>
    </>
  );
}
