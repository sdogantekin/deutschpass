import { Fragment, useId, type ReactNode, type Ref } from "react";
import type { Exercise, Tip } from "../b1/tip";
import { isRight, optionsOf, rightSentences } from "../b1/tip-answer";
import type { TipSession } from "../b1/tip-session";
import { useT } from "../i18n";
import type { Language } from "../i18n/language";
import { ExerciseBar, MAIN_BUTTON } from "./exercise-bar";
import { ExerciseBuild } from "./exercise-build";
import { ExerciseChoice } from "./exercise-choice";
import { ExerciseMistake } from "./exercise-mistake";
import { MarkedText } from "./marked-text";
import { PageHeading } from "./page-heading";
import { ProgressBar } from "./progress-bar";
import { Sign } from "./sign";

/** The running round: one exercise on the screen (D56). */
export function TipExercises({
  tip,
  session,
  language,
  headingRef,
  feedbackRef,
  onAnswer,
  onNext,
  onBack,
}: {
  tip: Tip;
  session: TipSession;
  language: Language;
  headingRef: Ref<HTMLHeadingElement>; // to move focus to a new exercise (D17)
  feedbackRef: Ref<HTMLParagraphElement>;
  onAnswer: (answer: string) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const t = useT();
  const progressId = useId();
  const { position, answers } = session;
  const total = tip.exercises.length;
  const exercise = tip.exercises[position];
  const answer = answers.at(position);

  return (
    <div className="first-screen card-session @container flex flex-1 flex-col wrap-break-word">
      <PageHeading hidden>{tip.title[language]}</PageHeading>
      <div className="mb-2 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="-ml-3 grid size-11 cursor-pointer place-items-center text-link"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-6 fill-none stroke-current stroke-[2.5]"
          >
            <path d="M20 12H5M11 5l-7 7 7 7" />
          </svg>
          <span className="sr-only">{t("pages.tip.back")}</span>
        </button>
        <div className="-mt-2 flex-1">
          <ProgressBar value={answers.length} max={total} isNeutral />
        </div>
        <span aria-hidden="true" className="font-bold tabular-nums">
          {position + 1} / {total}
        </span>
        <p id={progressId} className="sr-only">
          {t("question.position", { number: position + 1, total })}
        </p>
      </div>
      {/* New for every exercise, so that nothing is left of the last one. */}
      <Fragment key={exercise.id}>
        <h2
          ref={headingRef}
          tabIndex={-1}
          aria-describedby={progressId}
          className="outline-none"
        >
          <span className="block text-muted">
            {t(`pages.tip.exercise.${exercise.kind}`)}
          </span>{" "}
          <Task exercise={exercise} answer={answer} language={language} />
        </h2>
        {(exercise.kind === "gap" || exercise.kind === "reply") && (
          <ExerciseChoice
            options={optionsOf(exercise)}
            right={exercise.answer}
            answer={answer}
            onAnswer={onAnswer}
          />
        )}
        {exercise.kind === "mistake" && (
          <ExerciseMistake exercise={exercise} answer={answer} onAnswer={onAnswer} />
        )}
        {exercise.kind === "build" && (
          <ExerciseBuild exercise={exercise} answer={answer} onAnswer={onAnswer} />
        )}
        {answer !== undefined && (
          <>
            <Feedback
              exercise={exercise}
              answer={answer}
              language={language}
              feedbackRef={feedbackRef}
            />
            <ExerciseBar>
              <button type="button" onClick={onNext} className={MAIN_BUTTON}>
                {t(
                  position === total - 1
                    ? "pages.tip.exercise.toResult"
                    : "pages.tip.exercise.next",
                )}
              </button>
            </ExerciseBar>
          </>
        )}
      </Fragment>
    </div>
  );
}

/** What the exercise is about, if there is more than the kind to say. */
function Task({
  exercise,
  answer,
  language,
}: {
  exercise: Exercise;
  answer: string | undefined;
  language: Language;
}) {
  const style = "mt-1 text-xl font-bold";
  switch (exercise.kind) {
    case "gap": {
      const [before, after] = exercise.de.split("___");
      return (
        <span lang="de" className={`block ${style}`}>
          {before}
          <Gap options={optionsOf(exercise)} language={language}>
            {answer !== undefined && exercise.answer}
          </Gap>
          {after}
          {exercise.hint && (
            <span className="font-normal text-muted"> ({exercise.hint})</span>
          )}
        </span>
      );
    }
    case "reply":
      return (
        <span
          lang="de"
          className={`inline-block max-w-full rounded-2xl wrap-anywhere hyphens-auto rounded-bl-none border-2 border-line bg-card px-4 py-3 ${style}`}
        >
          {exercise.de}
        </span>
      );
    case "build":
      return <span className={`block ${style}`}>{exercise.meaning[language]}</span>;
    case "mistake":
      return null;
  }
}

/** As wide as the longest option from the start, so that nothing moves later. */
function Gap({
  options,
  language,
  children,
}: {
  options: string[];
  language: Language;
  children: ReactNode;
}) {
  const t = useT();

  return (
    <span className="inline-grid max-w-full border-b-3 border-link text-center">
      {options.map((option) => (
        <span
          key={option}
          aria-hidden="true"
          className="invisible col-start-1 row-start-1 px-1"
        >
          {option}
        </span>
      ))}
      <span className="col-start-1 row-start-1 px-1">
        {children || (
          <span lang={language} className="sr-only">
            {t("pages.tip.exercise.blank")}
          </span>
        )}
      </span>
    </span>
  );
}

function Feedback({
  exercise,
  answer,
  language,
  feedbackRef,
}: {
  exercise: Exercise;
  answer: string;
  language: Language;
  feedbackRef: Ref<HTMLParagraphElement>;
}) {
  const t = useT();
  const right = isRight(exercise, answer);
  const others =
    exercise.kind === "build" ? rightSentences(exercise, answer).others : [];

  return (
    <section
      className={`mt-4 rounded-2xl border-2 px-4 py-3 ${right ? "border-correct bg-correct/10" : "border-wrong bg-wrong/10"}`}
    >
      <p ref={feedbackRef} tabIndex={-1} className="outline-none">
        <strong
          className={`flex items-center gap-2 text-lg ${right ? "text-correct" : "text-wrong"}`}
        >
          <Sign isRight={right} />
          {t(right ? "pages.tip.exercise.right" : "pages.tip.exercise.wrong")}
        </strong>
        <RightSentence exercise={exercise} answer={answer} />
      </p>
      {/* For "build", it is the task. */}
      {exercise.kind !== "build" && (
        <p className="text-muted">{exercise.meaning[language]}</p>
      )}
      <p className="mt-2">
        <MarkedText>{exercise.explanation[language]}</MarkedText>
      </p>
      {others.length > 0 && (
        <>
          <p className="mt-2 text-muted">{t("pages.tip.exercise.alsoRight")}</p>
          <ul lang="de">
            {others.map((sentence) => (
              <li key={sentence}>{sentence}</li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

/** Read out with the result. On screen, the options already show it. */
function RightSentence({
  exercise,
  answer,
}: {
  exercise: Exercise;
  answer: string;
}) {
  const t = useT();
  const label = (
    <span className="sr-only"> {t("pages.tip.exercise.rightSentence")}: </span>
  );
  if (exercise.kind === "gap" || exercise.kind === "reply") {
    return (
      <span className="sr-only">
        {label}
        <span lang="de">{exercise.answer}</span>
      </span>
    );
  }
  return (
    <span className="mt-1 block text-lg">
      {label}
      <span lang="de">
        {exercise.kind === "mistake" ? (
          <MarkedText className="rounded-sm bg-correct/20 box-decoration-clone px-0.5">
            {exercise.right}
          </MarkedText>
        ) : (
          rightSentences(exercise, answer).first
        )}
      </span>
    </span>
  );
}
