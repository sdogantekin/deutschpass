import type { Ref } from "react";
import { countUnanswered } from "../citizenship/attempt";
import { useT } from "../i18n";
import { isFirstClick } from "../lib/double-click";
import type { RunningExam } from "../progress";

// Not a check mark, which means "correct" in the rest of the app.
const PATHS = {
  answered: "M10 4a6 6 0 1 0 0 12a6 6 0 1 0 0-12",
  flagged: "M5 19V2h11l-3 4 3 4H5",
};

/** All questions of the exam with their state, as numbers to jump to. */
export function ExamNavigator({
  exam,
  headingRef,
  onGoTo,
}: {
  exam: RunningExam;
  headingRef: Ref<HTMLHeadingElement>;
  onGoTo: (position: number) => void;
}) {
  const t = useT();
  const { questionIds, answers, flagged, position } = exam;
  const total = answers.length;

  return (
    <section className="mt-8">
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="scroll-mt-4 text-xl font-bold outline-none"
      >
        {t("pages.exam.overview")}
      </h2>
      <p className="mt-2">
        {t("pages.exam.answeredCount", {
          number: total - countUnanswered(exam),
          total,
        })}
      </p>
      <ol className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-1">
        {questionIds.map((id, index) => {
          const isCurrent = index === position;
          const isAnswered = answers[index] !== null;
          const isFlagged = flagged.includes(id);
          const label = [
            t("pages.exam.question", { number: index + 1 }),
            isAnswered && t("pages.exam.marks.answered"),
            isFlagged && t("pages.exam.marks.flagged"),
          ];
          return (
            <li key={id}>
              <button
                type="button"
                aria-label={label.filter(Boolean).join(", ")}
                aria-current={isCurrent ? "true" : undefined}
                onClick={(event) => isFirstClick(event) && onGoTo(index)}
                className={`flex min-h-13 w-full flex-col items-center justify-center rounded-lg border-2 hover:border-ink ${isCurrent ? "border-ink bg-ink font-bold text-page underline forced-colors:border-4" : "border-muted bg-card"}`}
              >
                {index + 1}
                <span className="flex h-4 gap-0.5">
                  {isAnswered && <MarkIcon mark="answered" />}
                  {isFlagged && <MarkIcon mark="flagged" />}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      {/* The buttons have the same information as text. */}
      <ul
        aria-hidden="true"
        className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted"
      >
        <li className="flex items-center gap-2">
          <span className="size-4 rounded-sm border-2 border-ink bg-ink forced-colors:border-4" />
          {t("pages.exam.marks.current")}
        </li>
        {(["answered", "flagged"] as const).map((mark) => (
          <li key={mark} className="flex items-center gap-2">
            <MarkIcon mark={mark} />
            {t(`pages.exam.marks.${mark}`)}
          </li>
        ))}
      </ul>
    </section>
  );
}

function MarkIcon({ mark }: { mark: keyof typeof PATHS }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className={`size-4 shrink-0 fill-current stroke-current ${mark === "flagged" ? "stroke-3" : ""}`}
    >
      <path d={PATHS[mark]} />
    </svg>
  );
}
