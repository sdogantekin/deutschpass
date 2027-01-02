import { useEffect } from "react";
import { track } from "../analytics";
import { onVisibilityChange } from "../lib/on-visibility-change";
import { useProgress, type ExamAttempt } from "../progress";
import { submitExam } from "./actions";
import { completedEvent } from "./attempt";
import { useCatalog } from "./catalog";
import { remainingMs } from "./exam";

/**
 * Submits the running exam when its time is over. Only for the layout around all screens (D22).
 * "onEnd" must always be the same function.
 */
export function useExamExpiry(onEnd?: (attempt: ExamAttempt) => void): void {
  const exam = useProgress()?.progress.exam;
  const catalog = useCatalog();

  useEffect(() => {
    if (!exam || catalog.status !== "ready") return;
    const { startedAt } = exam;
    const { questions } = catalog;
    let timeout: number | undefined;

    const check = () => {
      window.clearTimeout(timeout);
      const left = remainingMs(exam, Date.now());
      if (left > 0) {
        // Not one long timeout: it would stand still while the device sleeps.
        timeout = window.setTimeout(check, Math.min(left, 1000));
        return;
      }
      const attempt = submitExam(questions, startedAt);
      if (!attempt) return;
      track("exam_completed", completedEvent(attempt));
      onEnd?.(attempt);
    };

    check();
    const stopListening = onVisibilityChange(check);
    return () => {
      window.clearTimeout(timeout);
      stopListening();
    };
  }, [exam, catalog, onEnd]);
}
