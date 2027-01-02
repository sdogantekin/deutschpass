import { useLocation } from "react-router";
import {
  GENERAL_COUNT,
  isPassed,
  PASS_SCORE,
  STATE_COUNT,
} from "../citizenship/exam";
import { CHART_EXAMS } from "../citizenship/stats";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { formatDate } from "../lib/format-time";
import type { ExamAttempt } from "../progress";

const MIN_SCORE_FOR_LABEL = 6;
const height = (score: number) => `${(score / (GENERAL_COUNT + STATE_COUNT)) * 100}%`;

/** The last exams, the oldest on the left. Passed bars are full and reach the line. */
export function ExamChart({ attempts }: { attempts: ExamAttempt[] }) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const last = attempts.slice(-CHART_EXAMS);

  return (
    <>
      <div aria-hidden="true" className="relative mt-3 flex h-40 border-b-2 border-muted">
        {/* From the right, so that with large text the oldest ones wrap out of view. */}
        <div className="flex min-w-0 flex-1 flex-row-reverse flex-wrap justify-end gap-x-0.5 overflow-hidden min-[23rem]:gap-x-1">
          {[...last].reverse().map(({ startedAt, score }) => (
            <div
              key={startedAt}
              className="relative h-full max-w-12 flex-[1_0_1.25rem]"
            >
              <div
                className={`absolute inset-x-0 bottom-0 rounded-t-md border-2 border-b-0 ${isPassed(score) ? "border-correct bg-correct forced-colors:bg-[Highlight]" : "border-wrong bg-wrong/10"}`}
                style={{ height: height(score) }}
              />
              <span
                className={`absolute inset-x-0 text-center text-sm font-bold tracking-tight tabular-nums ${isPassed(score) ? "text-page forced-colors:forced-color-adjust-none forced-colors:text-[HighlightText]" : ""}`}
                // Above a bar that is too low for it.
                style={{ bottom: score < MIN_SCORE_FOR_LABEL ? height(score) : "2px" }}
              >
                {score}
              </span>
            </div>
          ))}
        </div>
        <div className="relative ml-2 shrink-0 text-sm leading-tight font-bold">
          {/* As wide as the label, which stands at the line. */}
          <span className="invisible block h-0">{t("pages.progress.pass")}</span>
          <span
            className="absolute left-0 translate-y-1/2"
            style={{ bottom: height(PASS_SCORE) }}
          >
            {t("pages.progress.pass")}
            <br />
            {PASS_SCORE}
          </span>
        </div>
        <PassLine label={t("pages.progress.pass")} />
      </div>
      <ol className="sr-only">
        {last.map(({ startedAt, score }) => (
          <li key={startedAt}>
            {t("pages.progress.exam", {
              date: formatDate(startedAt, language),
              score: t("pages.results.score", {
                score,
                total: GENERAL_COUNT + STATE_COUNT,
              }),
              result: t(
                isPassed(score) ? "pages.results.passed" : "pages.results.failedShort",
              ),
            })}
          </li>
        ))}
      </ol>
    </>
  );
}

/** Over the bars, up to the label. */
function PassLine({ label }: { label: string }) {
  return (
    <div
      className="absolute inset-x-0 flex translate-y-1/2"
      style={{ bottom: height(PASS_SCORE) }}
    >
      <div className="flex-1 border-t-2 border-dashed border-ink" />
      <span className="invisible ml-2 h-0 text-sm font-bold">{label}</span>
    </div>
  );
}
