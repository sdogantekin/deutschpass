import { useRemainingSeconds } from "../citizenship/use-remaining-seconds";
import { useT } from "../i18n";
import { useProgress, type RunningExam } from "../progress";

export function RunningExamNote() {
  const exam = useProgress()?.progress.exam;
  return exam && <Note exam={exam} />;
}

function Note({ exam }: { exam: RunningExam }) {
  const t = useT();
  // At 0, test-layout.tsx is about to end the exam.
  if (!useRemainingSeconds(exam)) return null;
  return <p className="mt-3 font-bold">{t("pages.test.modes.exam.running")}</p>;
}
