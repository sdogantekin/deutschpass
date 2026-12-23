import type { ReactNode, Ref } from "react";
import { useLocation } from "react-router";
import type { Question } from "../citizenship/question";
import {
  translationLanguage,
  translationOf,
} from "../citizenship/translation";
import { useT } from "../i18n";
import { languageFromPath, type Language } from "../i18n/language";
import type { ContentLanguage } from "../progress";
import { QuestionImage } from "./question-image";

/**
 * One question. With `onChoose`, the answers are buttons and nothing gives the
 * solution away. Without it, the correct answer and the explanation are shown.
 */
export function QuestionView({
  question,
  label,
  contentLanguage,
  headingRef,
  onChoose,
  chosen,
  feedback,
}: {
  question: Question;
  label: string; // for example "Question 21 of 300"
  contentLanguage: ContentLanguage;
  headingRef?: Ref<HTMLHeadingElement>; // to move focus to a new question (D17)
  onChoose?: (index: number) => void;
  chosen?: number; // the user's answer, marked in the solution
  feedback?: ReactNode; // between the answers and the explanation
}) {
  const uiLanguage = languageFromPath(useLocation().pathname) ?? "en";
  const translateTo = translationLanguage(contentLanguage);
  const translation = translationOf(question.text, translateTo);

  return (
    <article>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="scroll-mt-4 text-xl font-bold wrap-break-word outline-none"
      >
        <span className="mb-2 block text-base font-normal text-muted">
          {label}
        </span>
        <span lang="de">{question.text.de}</span>
      </h2>
      {translateTo && translation && (
        <>
          <p lang={translateTo} className="mt-2 wrap-break-word">
            {translation}
          </p>
          <UnofficialNote kind="translation" question={question} />
        </>
      )}
      {question.image && <QuestionImage key={question.id} question={question} />}
      <ul className="mt-5 space-y-3">
        {question.answers.map((answer, index) => (
          <Answer
            key={index}
            answer={answer}
            translateTo={translateTo}
            onChoose={onChoose && (() => onChoose(index))}
            mark={onChoose ? undefined : markOf(index, question, chosen)}
          />
        ))}
      </ul>
      {feedback}
      {/* There are no German explanations, so "German only" uses the page language. */}
      {!onChoose && (
        <Explanation question={question} language={translateTo ?? uiLanguage} />
      )}
    </article>
  );
}

type Mark = "correctAnswer" | "yourAnswerCorrect" | "yourAnswerWrong";

function markOf(
  index: number,
  question: Question,
  chosen: number | undefined,
): Mark | undefined {
  if (index === question.correctIndex) {
    return index === chosen ? "yourAnswerCorrect" : "correctAnswer";
  }
  return index === chosen ? "yourAnswerWrong" : undefined;
}

function Answer({
  answer,
  translateTo,
  onChoose,
  mark,
}: {
  answer: Question["answers"][number];
  translateTo: Language | null;
  onChoose?: () => void;
  mark?: Mark;
}) {
  const t = useT();
  const translation = translationOf(answer, translateTo);
  const isWrong = mark === "yourAnswerWrong";

  // Only spans, because a button must not contain paragraphs.
  const text = (
    <>
      <span lang="de" className={`block ${mark ? "font-bold" : ""}`}>
        {answer.de}
      </span>
      {translateTo && translation && (
        <span lang={translateTo} className="mt-1 block text-muted">
          {translation}
        </span>
      )}
    </>
  );
  const box = "rounded-xl border-2 bg-card px-4 py-3 wrap-break-word";

  if (onChoose) {
    return (
      <li>
        <button
          type="button"
          // The second click of a double click on "Next" lands here. Ignore it.
          onClick={(event) => event.detail < 2 && onChoose()}
          className={`${box} w-full cursor-pointer border-muted text-left hover:border-ink hover:ring-2 hover:ring-ink`}
        >
          {text}
        </button>
      </li>
    );
  }
  const border = isWrong ? "border-wrong" : "border-correct";
  return (
    <li className={`${box} ${mark ? border : "border-line"}`}>
      {mark && (
        <p
          className={`mb-1 flex items-center gap-2 font-bold ${isWrong ? "text-wrong" : "text-correct"}`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="size-5 shrink-0 fill-none stroke-current stroke-3"
          >
            <path d={isWrong ? "M4 4l12 12M16 4L4 16" : "M3 11l5 5 9-12"} />
          </svg>
          {t(`question.${mark}`)}
        </p>
      )}
      {text}
    </li>
  );
}

function Explanation({
  question,
  language,
}: {
  question: Question;
  language: Language;
}) {
  const t = useT();
  const explanation = question.explanation?.[language];
  if (!explanation) return null;

  return (
    <section className="mt-6">
      <h3 className="text-lg font-bold">{t("question.explanation")}</h3>
      <p lang={language} className="mt-2 wrap-break-word">
        {explanation}
      </p>
      <UnofficialNote kind="explanation" question={question} />
    </section>
  );
}

function UnofficialNote({
  kind,
  question,
}: {
  kind: "translation" | "explanation";
  question: Question;
}) {
  const t = useT();

  return (
    <p className="mt-2 text-sm text-muted">
      {question.translationStatus === "draft"
        ? t(`question.draft.${kind}`)
        : t(`question.unofficial.${kind}`)}
    </p>
  );
}
