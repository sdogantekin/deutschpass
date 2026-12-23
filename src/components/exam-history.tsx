import type { Ref } from "react";
import { useLocation } from "react-router";
import { isPassed } from "../citizenship/exam";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { formatDate, formatTime } from "../lib/format-time";
import type { ExamAttempt } from "../progress";

/** All attempts, the newest first. */
export function ExamHistory({
  attempts,
  headingRef,
}: {
  attempts: ExamAttempt[];
  headingRef: Ref<HTMLHeadingElement>;
}) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";

  return (
    <section>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="scroll-mt-4 text-xl font-bold outline-none"
      >
        {t("pages.results.history")}
      </h2>
      <ol className="mt-3 divide-y divide-line border-y border-line">
        {[...attempts].reverse().map((attempt) => (
          <li key={attempt.startedAt} className="py-3">
            <p className="text-muted">
              {formatDate(attempt.startedAt, language)}
            </p>
            <p className="mt-1">
              <strong>
                {t(
                  isPassed(attempt.score)
                    ? "pages.results.passed"
                    : "pages.results.failedShort",
                )}
              </strong>
              {": "}
              {t("pages.results.score", {
                score: attempt.score,
                total: attempt.questionIds.length,
              })}
            </p>
            <p>
              {t("pages.results.duration")}: {formatTime(attempt.durationSec)}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
