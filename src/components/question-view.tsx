import { useId, type ReactNode, type Ref } from "react";
import { useLocation } from "react-router";
import type { Question } from "../citizenship/question";
import {
  translationLanguage,
  translationOf,
} from "../citizenship/translation";
import { useT } from "../i18n";
import { languageFromPath, type Language } from "../i18n/language";
import { ignoreSecondClick, isFirstClick } from "../lib/double-click";
import type { ContentLanguage } from "../progress";
import { QuestionImage } from "./question-image";
import { TranslationToggle } from "./translation-toggle";

/**
 * One question. With `onChoose`, the user can answer and nothing gives the
 * solution away: with buttons for one final answer, or, if `chosen` is given
 * too, with radio buttons for an answer that can be changed. Without
 * `onChoose`, the correct answer and the explanation are shown.
 */
export function QuestionView({
  question,
  label,
  contentLanguage,
  headingRef,
  onChoose,
  chosen,
  feedback,
  headingLevel = 2,
}: {
  question: Question;
  label: string; // for example "Question 21 of 300"
  contentLanguage: ContentLanguage;
  headingRef?: Ref<HTMLHeadingElement>; // to move focus to a new question (D17)
  onChoose?: (index: number) => void;
  chosen?: number | null; // the user's answer. Null: none yet
  feedback?: ReactNode; // between the answers and the explanation
  headingLevel?: 2 | 3;
}) {
  const t = useT();
  const uiLanguage = languageFromPath(useLocation().pathname) ?? "en";
  const translateTo = translationLanguage(contentLanguage);
  const translation = translationOf(question.text, translateTo);
  const hasTranslation = [question.text, ...question.answers].some((text) =>
    translationOf(text, uiLanguage),
  );
  const headingId = useId();
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const canChange = onChoose && chosen !== undefined;

  return (
    <article>
      <Heading
        id={headingId}
        ref={headingRef}
        tabIndex={-1}
        className="scroll-mt-4 text-xl font-bold wrap-break-word outline-none"
      >
        <span className="mb-2 block text-base font-normal text-muted">
          {label}
        </span>
        <span lang="de">{question.text.de}</span>
      </Heading>
      {translateTo && translation && (
        <p lang={translateTo} className="mt-2 wrap-break-word">
          {translation}
        </p>
      )}
      {hasTranslation && (
        <div className="flex flex-wrap items-center gap-x-4">
          {translateTo && (
            <UnofficialNote kind="translation" question={question} />
          )}
          <TranslationToggle
            isShown={translateTo !== null}
            hideText={t("question.hideTranslation")}
            showText={t("question.showTranslation")}
          />
        </div>
      )}
      {question.image && <QuestionImage key={question.id} question={question} />}
      {canChange ? (
        <div
          role="radiogroup"
          aria-labelledby={headingId}
          className="mt-5 space-y-3"
        >
          {question.answers.map((answer, index) => (
            <AnswerOption
              key={index}
              name={headingId}
              answer={answer}
              translateTo={translateTo}
              checked={index === chosen}
              onChoose={() => onChoose(index)}
            />
          ))}
        </div>
      ) : (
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
      )}
      {feedback}
      {/* Always in the page language, also when the translation is hidden. */}
      {!onChoose && (
        <Explanation
          question={question}
          language={uiLanguage}
          headingLevel={headingLevel === 2 ? 3 : 4}
        />
      )}
    </article>
  );
}

type Mark = "correctAnswer" | "yourAnswerCorrect" | "yourAnswerWrong";

function markOf(
  index: number,
  question: Question,
  chosen: number | null | undefined,
): Mark | undefined {
  if (index === question.correctIndex) {
    return index === chosen ? "yourAnswerCorrect" : "correctAnswer";
  }
  return index === chosen ? "yourAnswerWrong" : undefined;
}

const BOX = "rounded-xl border-2 bg-card px-4 py-3 wrap-break-word";

/** Only spans, because buttons and labels must not contain paragraphs. */
function AnswerText({
  answer,
  translateTo,
  bold,
}: {
  answer: Question["answers"][number];
  translateTo: Language | null;
  bold?: boolean;
}) {
  const translation = translationOf(answer, translateTo);

  return (
    <>
      <span lang="de" className={`block ${bold ? "font-bold" : ""}`}>
        {answer.de}
      </span>
      {translateTo && translation && (
        <span lang={translateTo} className="mt-1 block text-muted">
          {translation}
        </span>
      )}
    </>
  );
}

/** An answer that can still be changed. Only the chosen one has a thick frame. */
function AnswerOption({
  name,
  answer,
  translateTo,
  checked,
  onChoose,
}: {
  name: string;
  answer: Question["answers"][number];
  translateTo: Language | null;
  checked: boolean;
  onChoose: () => void;
}) {
  return (
    <label
      onClickCapture={ignoreSecondClick}
      className={`${BOX} flex cursor-pointer items-center gap-3 border-muted hover:border-ink has-checked:border-link has-checked:ring-2 has-checked:ring-link`}
    >
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChoose}
        className="size-5 shrink-0 accent-link"
      />
      <span className="min-w-0">
        <AnswerText answer={answer} translateTo={translateTo} />
      </span>
    </label>
  );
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
  const isWrong = mark === "yourAnswerWrong";
  const text = (
    <AnswerText answer={answer} translateTo={translateTo} bold={!!mark} />
  );

  if (onChoose) {
    return (
      <li>
        <button
          type="button"
          // The second click of a double click on "Next" lands here. Ignore it.
          onClick={(event) => isFirstClick(event) && onChoose()}
          className={`${BOX} w-full cursor-pointer border-muted text-left hover:border-ink hover:ring-2 hover:ring-ink`}
        >
          {text}
        </button>
      </li>
    );
  }
  const border = isWrong ? "border-wrong" : "border-correct";
  return (
    <li className={`${BOX} ${mark ? border : "border-line"}`}>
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
  headingLevel,
}: {
  question: Question;
  language: Language;
  headingLevel: 3 | 4;
}) {
  const t = useT();
  const Heading = headingLevel === 3 ? "h3" : "h4";
  const explanation = question.explanation?.[language];
  if (!explanation) return null;

  return (
    <section className="mt-6">
      <Heading className="text-lg font-bold">
        {t("question.explanation")}
      </Heading>
      <p lang={language} className="mt-2 wrap-break-word">
        {explanation}
      </p>
      <div className="mt-2">
        <UnofficialNote kind="explanation" question={question} />
      </div>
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
    <p className="text-sm text-muted">
      {question.translationStatus === "draft"
        ? t(`question.draft.${kind}`)
        : t(`question.unofficial.${kind}`)}
    </p>
  );
}
