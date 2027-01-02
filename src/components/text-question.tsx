import { Fragment, useId, type Ref } from "react";
import { optionsOf, rightOption, type B1Text } from "../b1/text";
import type { TextSession } from "../b1/text-session";
import { useT } from "../i18n";
import type { Language } from "../i18n/language";
import { ExerciseBar, MAIN_BUTTON } from "./exercise-bar";
import { ExerciseChoice } from "./exercise-choice";
import { GermanText, Proof } from "./german-text";
import { ListenBox } from "./listen-box";
import { MarkedText } from "./marked-text";
import { PageHeading } from "./page-heading";
import { PagePath } from "./page-path";
import { ProgressBar } from "./progress-bar";
import { Sign } from "./sign";
import type { Slow } from "./text-start";

/** One question about a text. A text to listen to stays hidden until the end. */
export function TextQuestionView({
  text,
  session: { position, answers },
  language,
  slow,
  headingRef,
  feedbackRef,
  onAnswer,
  onNext,
}: {
  text: B1Text;
  session: TextSession;
  language: Language;
  slow: Slow;
  headingRef: Ref<HTMLHeadingElement>; // to move focus to a new question (D17)
  feedbackRef: Ref<HTMLParagraphElement>;
  onAnswer: (answer: string, isByKey: boolean) => void;
  onNext: () => void;
}) {
  const t = useT();
  const progressId = useId();
  const question = text.questions[position];
  const total = text.questions.length;
  const answer = answers.at(position);
  const right = rightOption(question);
  const isListening = text.kind === "listen";

  return (
    <div className="@container wrap-break-word">
      <PagePath section="b1" page="texts" />
      <PageHeading hidden>{text.title[language]}</PageHeading>
      <div className="flex items-center gap-3">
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
      {isListening && <ListenBox {...slow} slug={text.slug} />}
      {/* New for every question, so that nothing is left of the last one. */}
      <Fragment key={question.id}>
        {!isListening && (
          <details className="mt-3">
            <summary className="min-h-11 w-fit cursor-pointer py-2.5 font-bold text-link">
              {t("pages.text.show")}
            </summary>
            <GermanText text={text} />
          </details>
        )}
        <h2
          ref={headingRef}
          tabIndex={-1}
          lang="de"
          aria-describedby={progressId}
          className="mt-5 text-xl font-bold outline-none"
        >
          {question.de}
        </h2>
        <ExerciseChoice
          options={optionsOf(question)}
          right={right}
          answer={answer}
          onAnswer={onAnswer}
        />
        {answer !== undefined && (
          <section
            className={`mt-4 rounded-2xl border-2 px-4 py-3 ${answer === right ? "border-correct bg-correct/10" : "border-wrong bg-wrong/10"}`}
          >
            <p ref={feedbackRef} tabIndex={-1} className="outline-none">
              <strong
                className={`flex items-center gap-2 text-lg ${answer === right ? "text-correct" : "text-wrong"}`}
              >
                <Sign isRight={answer === right} />
                {t(answer === right ? "pages.tip.exercise.right" : "pages.tip.exercise.wrong")}
              </strong>
              {/* On screen, the options already show it. */}
              <span className="sr-only">
                {" "}
                {t("pages.tip.exercise.rightSentence")}: <span lang="de">{right}</span>
              </span>
            </p>
            <p className="mt-1">
              <MarkedText>{question.explanation[language]}</MarkedText>
            </p>
            {!isListening && <Proof>{question.proof}</Proof>}
          </section>
        )}
      </Fragment>
      {/* There from the start, so that nothing moves with the answer. */}
      <ExerciseBar isSticky={answer !== undefined}>
        <button
          type="button"
          disabled={answer === undefined}
          onClick={onNext}
          className={MAIN_BUTTON}
        >
          {t(position === total - 1 ? "pages.tip.exercise.toResult" : "pages.tip.exercise.next")}
        </button>
      </ExerciseBar>
    </div>
  );
}
