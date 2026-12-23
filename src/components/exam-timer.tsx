import { useRemainingSeconds } from "../citizenship/use-remaining-seconds";
import { useT } from "../i18n";
import { formatTime } from "../lib/format-time";
import type { RunningExam } from "../progress";

const ANNOUNCED_MINUTES = [10, 5, 1];
const ANNOUNCEMENT_SECONDS = 10; // how long the text stays, so that it is never outdated

/** Only shows the time. The end of the exam is handled in test-layout.tsx (D22). */
export function ExamTimer({ exam }: { exam: RunningExam }) {
  const t = useT();
  const seconds = useRemainingSeconds(exam);
  const minutes = ANNOUNCED_MINUTES.find(
    (value) =>
      seconds !== null &&
      seconds <= value * 60 &&
      seconds > value * 60 - ANNOUNCEMENT_SECONDS,
  );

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
