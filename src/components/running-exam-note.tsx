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
  return <strong className="block">{t("pages.test.exam.running")}</strong>;
}
