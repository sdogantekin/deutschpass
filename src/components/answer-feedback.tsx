import type { Ref } from "react";
import type { Question } from "../citizenship/question";
import { useT } from "../i18n";

/** Whether the final answer was right. Gets the focus, so that it is read out. */
export function AnswerFeedback({
  question,
  chosen,
  feedbackRef,
}: {
  question: Question;
  chosen: number;
  feedbackRef: Ref<HTMLParagraphElement>;
}) {
  const t = useT();
  const isCorrect = chosen === question.correctIndex;

  return (
    <p ref={feedbackRef} tabIndex={-1} className="mt-5 scroll-mb-4">
      <strong>
        {t(isCorrect ? "question.feedback.correct" : "question.feedback.wrong")}
      </strong>
      {!isCorrect && (
        <>
          {" "}
          {t("question.correctAnswer")}:{" "}
          <span lang="de">{question.answers[question.correctIndex].de}</span>
        </>
      )}
    </p>
  );
}
