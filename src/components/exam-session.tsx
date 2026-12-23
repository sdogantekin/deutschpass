import { useRef, type MouseEvent, type RefObject } from "react";
import { useLocation } from "react-router";
import {
  answerExam,
  goToExamQuestion,
  toggleExamFlag,
} from "../citizenship/actions";
import { countUnanswered } from "../citizenship/attempt";
import type { Question } from "../citizenship/question";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { changeAndFocus } from "../lib/change-and-focus";
import { isFirstClick } from "../lib/double-click";
import type { ContentLanguage, RunningExam } from "../progress";
import { ConfirmDialog, openConfirmDialog } from "./confirm-dialog";
import { ExamNavigator } from "./exam-navigator";
import { ExamTimer } from "./exam-timer";
import { QuestionView } from "./question-view";
import { StepButtons } from "./step-buttons";
import { Toggle } from "./toggle";

/** The running exam. Nothing here says whether an answer is right. */
export function ExamSession({
  exam,
  question,
  contentLanguage,
  heading,
  onFinish,
  onCancel,
}: {
  exam: RunningExam;
  question: Question; // the one at exam.position
  contentLanguage: ContentLanguage;
  heading: RefObject<HTMLHeadingElement | null>;
  onFinish: () => void;
  onCancel: () => void;
}) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const overview = useRef<HTMLHeadingElement>(null);
  const finishDialog = useRef<HTMLDialogElement>(null);
  const cancelDialog = useRef<HTMLDialogElement>(null);
  const { startedAt, position, answers } = exam;
  const isLast = position === answers.length - 1;
  const unanswered = countUnanswered(exam);

  const show = (to: number) =>
    changeAndFocus(() => goToExamQuestion(startedAt, to), heading);

  function askToFinish(event: MouseEvent) {
    if (isFirstClick(event)) openConfirmDialog(finishDialog);
  }

  return (
    <>
      <p className="text-muted">
        {t("pages.exam.state")}:{" "}
        {/* The Turkish texts use the German names. */}
        <span lang={language === "tr" ? "de" : undefined}>
          {t(`states.${exam.state}`)}
        </span>
      </p>
      <div className="sticky-top-bar mt-2 mb-5 flex flex-wrap items-center justify-between gap-x-4 border-b border-line bg-page py-1">
        <ExamTimer exam={exam} />
        <button
          type="button"
          onClick={() => changeAndFocus(() => {}, overview)}
          className="min-h-11 text-link underline underline-offset-4"
        >
          {t("pages.exam.overview")}
        </button>
      </div>
      <QuestionView
        question={question}
        label={t("question.position", {
          number: position + 1,
          total: answers.length,
        })}
        contentLanguage={contentLanguage}
        headingRef={heading}
        onChoose={(index) => answerExam(startedAt, position, index)}
        chosen={answers[position]}
      />
      <Toggle
        label={t("pages.exam.flag")}
        checked={exam.flagged.includes(question.id)}
        onChange={() => toggleExamFlag(startedAt, question.id)}
      />
      <StepButtons
        onPrevious={position > 0 ? () => show(position - 1) : undefined}
        onNext={isLast ? askToFinish : () => show(position + 1)}
        nextLabel={isLast ? t("pages.exam.finish.button") : undefined}
      />
      <ExamNavigator exam={exam} headingRef={overview} onGoTo={show} />
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        {!isLast && (
          <button
            type="button"
            onClick={askToFinish}
            className="min-h-12 rounded-xl border-2 border-link px-6 font-bold text-link"
          >
            {t("pages.exam.finish.button")}
          </button>
        )}
        <button
          type="button"
          onClick={(event) =>
            isFirstClick(event) && openConfirmDialog(cancelDialog)
          }
          className="min-h-11 text-link underline underline-offset-4"
        >
          {t("pages.exam.cancel.button")}
        </button>
      </div>
      <ConfirmDialog
        ref={finishDialog}
        heading={t("pages.exam.finish.heading")}
        backLabel={t("pages.exam.back")}
        confirmLabel={t("pages.exam.finish.confirm")}
        onConfirm={onFinish}
      >
        <p>
          {unanswered > 0
            ? t("pages.exam.finish.unanswered", { number: unanswered })
            : t("pages.exam.finish.allAnswered")}
        </p>
        {exam.flagged.length > 0 && (
          <p>
            {t("pages.exam.finish.flagged", { number: exam.flagged.length })}
          </p>
        )}
        <p>{t("pages.exam.finish.final")}</p>
      </ConfirmDialog>
      <ConfirmDialog
        ref={cancelDialog}
        heading={t("pages.exam.cancel.heading")}
        backLabel={t("pages.exam.back")}
        confirmLabel={t("pages.exam.cancel.confirm")}
        onConfirm={onCancel}
      >
        <p>{t("pages.exam.cancel.text")}</p>
      </ConfirmDialog>
    </>
  );
}
