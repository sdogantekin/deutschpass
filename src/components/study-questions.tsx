import { useId, useRef, type SubmitEvent } from "react";
import { useLocation } from "react-router";
import { chooseStudyScope, goToStudyQuestion } from "../citizenship/actions";
import { activeContentLanguage } from "../citizenship/content-language";
import type { Question } from "../citizenship/question";
import { questionsFor } from "../citizenship/questions";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { changeAndFocus } from "../lib/change-and-focus";
import type { Progress } from "../progress";
import { BookmarkToggle } from "./bookmark-toggle";
import { QuestionView } from "./question-view";
import { RadioGroup } from "./radio-group";
import { Select } from "./select";
import { StateChoice } from "./state-choice";
import { StepButtons } from "./step-buttons";

const SCOPES = ["general", "state"] as const;

/** Browses the questions one at a time. Reading saves only the place (D33), no results (D23). */
export function StudyQuestions({
  catalog,
  progress,
}: {
  catalog: Question[];
  progress: Progress;
}) {
  const t = useT();
  const { scope, positions } = progress.study;
  const questions = questionsFor(catalog, progress.state).filter(
    (question) => question.scope === scope,
  );

  return (
    <>
      <RadioGroup
        legend={t("pages.study.scope")}
        options={SCOPES.map((value) => ({
          value,
          label: t(`pages.study.scopes.${value}`),
        }))}
        value={scope}
        onChange={chooseStudyScope}
      />
      {scope === "state" && (
        <div className="mt-6">
          <StateChoice />
        </div>
      )}
      {questions.length > 0 ? (
        <Browser
          questions={questions}
          // The catalog can have fewer questions than when the place was saved.
          position={Math.min(positions[scope], questions.length - 1)}
          savedLanguage={progress.contentLanguage}
        />
      ) : (
        <p className="mt-6">{t("pages.study.noState")}</p>
      )}
    </>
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
    changeAndFocus(() => goToStudyQuestion(to), heading);
  }

  function handleJump(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    show(Number(new FormData(event.currentTarget).get("position")));
  }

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
      <BookmarkToggle questionId={question.id} />
      <StepButtons
        onPrevious={position > 0 ? () => show(position - 1) : undefined}
        onNext={
          position < questions.length - 1
            ? () => show(position + 1)
            : undefined
        }
      />
      {/* The key resets the select when the question changes. */}
      <form
        key={question.id}
        onSubmit={handleJump}
        className="mt-6 flex flex-wrap items-center gap-3"
      >
        <label htmlFor={id} className="font-bold">
          {t("pages.study.goTo")}
        </label>
        <Select
          id={id}
          name="position"
          defaultValue={position}
        >
          {questions.map(({ id, number }, index) => (
            <option key={id} value={index}>
              {number}
            </option>
          ))}
        </Select>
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
