import { useRef, useState } from "react";
import { Navigate, useLocation } from "react-router";
import { track } from "../analytics";
import { discardExam, startExam, submitExam } from "../citizenship/actions";
import { abandonedEvent, completedEvent } from "../citizenship/attempt";
import { activeContentLanguage } from "../citizenship/content-language";
import { isIntact, remainingMs } from "../citizenship/exam";
import type { Question } from "../citizenship/question";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { changeAndFocus } from "../lib/change-and-focus";
import { isFirstClick } from "../lib/double-click";
import type { Progress, RunningExam } from "../progress";
import { ExamSession } from "./exam-session";
import { ExamStart } from "./exam-start";

/** The start screen or the running exam. When the exam ends, the results follow. */
export function Exam({
  catalog,
  progress,
}: {
  catalog: Question[];
  progress: Progress;
}) {
  const { exam, state, attempts } = progress;
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const heading = useRef<HTMLHeadingElement>(null); // of what is on screen

  // The last exam on screen. It can end here, by time, or in another tab.
  const [shownExam, setShownExam] = useState(exam?.startedAt);
  if (exam && exam.startedAt !== shownExam) setShownExam(exam.startedAt);

  function handleStart() {
    if (!state) return;
    let started = false;
    changeAndFocus(() => {
      started = startExam(catalog, state);
    }, heading);
    if (started) track("exam_started", { state });
  }

  function handleFinish({ startedAt }: RunningExam) {
    const attempt = submitExam(catalog, startedAt);
    if (attempt) track("exam_completed", completedEvent(attempt));
  }

  function handleCancel(shown: RunningExam) {
    const now = Date.now();
    if (remainingMs(shown, now) === 0) {
      handleFinish(shown); // The time was over first.
      return;
    }
    let removed: RunningExam | null = null;
    changeAndFocus(() => {
      removed = discardExam(shown.startedAt);
    }, heading);
    if (removed && isIntact(removed, catalog)) {
      track("exam_abandoned", abandonedEvent(removed, now));
    }
  }

  if (!exam) {
    if (shownExam !== undefined && attempts.at(-1)?.startedAt === shownExam) {
      return <Navigate to={`/${language}/test/results`} replace />;
    }
    return (
      <ExamStart
        progress={progress}
        headingRef={heading}
        onStart={handleStart}
      />
    );
  }
  const question = catalog.find(
    ({ id }) => id === exam.questionIds[exam.position],
  );
  if (!question || !isIntact(exam, catalog)) {
    return <BrokenExam onDiscard={() => handleCancel(exam)} />;
  }
  return (
    <ExamSession
      key={exam.startedAt}
      exam={exam}
      question={question}
      contentLanguage={activeContentLanguage(progress.contentLanguage, language)}
      heading={heading}
      onFinish={() => handleFinish(exam)}
      onCancel={() => handleCancel(exam)}
    />
  );
}

/** A question of the exam is no longer in the catalog (D22). */
function BrokenExam({ onDiscard }: { onDiscard: () => void }) {
  const t = useT();

  return (
    <>
      <p>{t("pages.exam.broken.text")}</p>
      <button
        type="button"
        onClick={(event) => isFirstClick(event) && onDiscard()}
        className="mt-4 min-h-12 rounded-xl border-2 border-link px-6 font-bold text-link"
      >
        {t("pages.exam.broken.button")}
      </button>
    </>
  );
}
