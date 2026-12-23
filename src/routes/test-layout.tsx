import { useEffect } from "react";
import { Outlet } from "react-router";
import { track } from "../analytics";
import { submitExam } from "../citizenship/actions";
import { completedEvent } from "../citizenship/attempt";
import { useCatalog } from "../citizenship/catalog";
import { remainingMs } from "../citizenship/exam";
import { closeOutdatedPracticeSession } from "../citizenship/practice-session";
import { StorageNotice } from "../components/storage-notice";
import { useProgress } from "../progress";

export default function TestLayout() {
  const state = useProgress()?.progress.state;
  useExamExpiry();

  // Here and not on the practice page, because the state can change on any test page.
  useEffect(() => {
    if (state !== undefined) closeOutdatedPracticeSession(state);
  }, [state]);

  return (
    <>
      <StorageNotice />
      <Outlet />
    </>
  );
}

/** Submits the running exam when its time is over, on any test page (D22). */
function useExamExpiry(): void {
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
      if (attempt) track("exam_completed", completedEvent(attempt));
    };

    check();
    document.addEventListener("visibilitychange", check);
    return () => {
      window.clearTimeout(timeout);
      document.removeEventListener("visibilitychange", check);
    };
  }, [exam, catalog]);
}
