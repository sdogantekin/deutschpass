import type { Ref } from "react";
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

/** One question with its correct answer and explanation. */
export function QuestionView({
  question,
  label,
  contentLanguage,
  headingRef,
}: {
  question: Question;
  label: string; // for example "Question 21 of 300"
  contentLanguage: ContentLanguage;
  headingRef?: Ref<HTMLHeadingElement>; // to move focus to a new question (D17)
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
            isCorrect={index === question.correctIndex}
          />
        ))}
      </ul>
      {/* There are no German explanations, so "German only" uses the page language. */}
      <Explanation question={question} language={translateTo ?? uiLanguage} />
    </article>
  );
}

function Answer({
  answer,
  translateTo,
  isCorrect,
}: {
  answer: Question["answers"][number];
  translateTo: Language | null;
  isCorrect: boolean;
}) {
  const t = useT();
  const translation = translationOf(answer, translateTo);

  return (
    <li
      className={`rounded-xl border-2 bg-card px-4 py-3 wrap-break-word ${isCorrect ? "border-correct" : "border-line"}`}
    >
      {isCorrect && (
        <p className="mb-1 flex items-center gap-2 font-bold text-correct">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="size-5 shrink-0 fill-none stroke-current stroke-3"
          >
            <path d="M3 11l5 5 9-12" />
          </svg>
          {t("question.correctAnswer")}
        </p>
      )}
      <p lang="de" className={isCorrect ? "font-bold" : undefined}>
        {answer.de}
      </p>
      {translateTo && translation && (
        <p lang={translateTo} className="mt-1 text-muted">
          {translation}
        </p>
      )}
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
