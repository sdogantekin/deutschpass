import { useState, type MouseEvent } from "react";
import type { Question } from "../citizenship/question";
import { useT } from "../i18n";
import type { ContentLanguage } from "../progress";
import { BookmarkToggle } from "./bookmark-toggle";
import { QuestionDetails } from "./question-details";
import { QuestionView } from "./question-view";

/** A question with its solution. With `onRemove`, its bookmark can be removed. */
export function ReviewItem({
  question,
  catalog,
  contentLanguage,
  onRemove,
}: {
  question: Question;
  catalog: Question[];
  contentLanguage: ContentLanguage;
  onRemove?: (event: MouseEvent) => void;
}) {
  const t = useT();
  // A list can have 310 items, so only an open one gets its content.
  const [isOpen, setIsOpen] = useState(false);
  const { scope, state, number } = question;

  return (
    <li>
      <QuestionDetails
        name={t(`pages.review.question.${scope}`, { number })}
        text={question.text.de}
        onToggle={(event) => setIsOpen(event.currentTarget.open)}
      >
        {isOpen && (
          <>
            <QuestionView
              question={question}
              label={t("question.position", {
                number,
                total: catalog.filter(
                  (other) => other.scope === scope && other.state === state,
                ).length,
              })}
              contentLanguage={contentLanguage}
              headingLevel={3}
            />
            {onRemove ? (
              <button
                type="button"
                onClick={onRemove}
                className="mt-6 min-h-11 rounded-xl border-2 border-link px-4 py-2 font-bold text-link"
              >
                {t("pages.review.remove")}
              </button>
            ) : (
              <BookmarkToggle questionId={question.id} />
            )}
          </>
        )}
      </QuestionDetails>
    </li>
  );
}
