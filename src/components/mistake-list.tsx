import type { Mistake } from "../citizenship/attempt";
import { useT } from "../i18n";
import type { ContentLanguage } from "../progress";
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
            <details className="group rounded-xl border-2 border-line bg-card">
              <summary className="min-h-11 cursor-pointer px-4 py-3 wrap-break-word">
                <strong>
                  {t("pages.exam.question", { number: position + 1 })}
                </strong>
                {/* Open, the whole question is right below. */}
                <span lang="de" className="mt-1 block group-open:hidden">
                  {question.text.de}
                </span>
              </summary>
              <div className="rounded-b-xl bg-page px-4 py-4">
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
              </div>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}
