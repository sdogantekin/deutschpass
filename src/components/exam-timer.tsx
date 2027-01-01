import { minutesToAnnounce } from "../citizenship/exam";
import { useRemainingSeconds } from "../citizenship/use-remaining-seconds";
import { useT } from "../i18n";
import { formatTime } from "../lib/format-time";
import type { RunningExam } from "../progress";

/** Only shows the time. The end of the exam is handled in test-layout.tsx (D22). */
export function ExamTimer({ exam }: { exam: RunningExam }) {
  const t = useT();
  const seconds = useRemainingSeconds(exam);
  const minutes = minutesToAnnounce(seconds);

  return (
    <>
      {/* Screen readers do not announce changes of a timer, only of a status. */}
      <p role="timer">
        {t("pages.exam.timeLeft")}:{" "}
        <strong className="text-lg tabular-nums">
          {seconds !== null && formatTime(seconds)}
        </strong>
      </p>
      <p role="status" className="sr-only">
        {minutes && t("pages.exam.minutesLeft", { number: minutes })}
      </p>
    </>
  );
}
