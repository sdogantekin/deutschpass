import { useLocation } from "react-router";
import { GENERAL_COUNT, STATE_COUNT } from "../citizenship/exam";
import { readiness } from "../citizenship/stats";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import type { ExamAttempt } from "../progress";

/** Readiness: the average of the last exams. Nothing without exams. */
export function ExamAverage({ attempts }: { attempts: ExamAttempt[] }) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const result = readiness(attempts);
  if (!result) return null;

  // One decimal, because 16.7 rounded to 17 would look like a pass.
  const average = new Intl.NumberFormat(language, {
    maximumFractionDigits: 1,
  }).format(result.averageScore);

  return (
    <p>
      {t("progress.examAverage", {
        count: result.exams,
        average,
        total: GENERAL_COUNT + STATE_COUNT,
      })}
    </p>
  );
}
