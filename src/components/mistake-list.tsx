import type { Mistake } from "../citizenship/attempt";
import { useT } from "../i18n";
import type { ContentLanguage } from "../progress";
import { QuestionDetails } from "./question-details";
import { QuestionView } from "./question-view";

/** Closed at first, because there can be 33. Open one to see the solution. */
export function MistakeList({
  heading,
  mistakes,
  total,
  contentLanguage,
}: {
  heading: string;
  mistakes: Mistake[];
  total: number;
  contentLanguage: ContentLanguage;
}) {
  const t = useT();
  if (mistakes.length === 0) return null;

  return (
    <section>
      <h2 className="text-xl font-bold">
        {heading} ({mistakes.length})
      </h2>
      <ul className="mt-3 space-y-3">
        {mistakes.map(({ question, position, chosen }) => (
          <li key={question.id}>
            <QuestionDetails
              name={t("pages.exam.question", { number: position + 1 })}
              text={question.text.de}
            >
              <QuestionView
                question={question}
                label={t("question.position", {
                  number: position + 1,
                  total,
                })}
                contentLanguage={contentLanguage}
                chosen={chosen}
                headingLevel={3}
              />
            </QuestionDetails>
          </li>
        ))}
      </ul>
    </section>
  );
}
