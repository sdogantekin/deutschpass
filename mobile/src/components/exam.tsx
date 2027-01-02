import { useEffect, useEffectEvent, useRef, useState } from "react";
import { AccessibilityInfo, StyleSheet, type View } from "react-native";
import { discardExam, startExam, submitExam } from "../../../src/citizenship/actions";
import { isTimeOver } from "../../../src/citizenship/attempt";
import { isIntact, isPassed, remainingMs } from "../../../src/citizenship/exam";
import type { Question } from "../../../src/citizenship/question";
import { useT } from "../../../src/i18n";
import type { ExamAttempt, Progress, RunningExam } from "../../../src/progress";
import { firstTap } from "../first-tap";
import { vibrate } from "../haptics";
import { useOpenInTab } from "../open";
import { markExam } from "../reminder";
import { useChangeAndFocus } from "../scroll";
import { useTheme } from "../theme";
import { Button } from "./button";
import { ExamSession } from "./exam-session";
import { ExamStart } from "./exam-start";
import { Screen } from "./screen";
import { Text } from "./text";

/** The start screen or the running exam. When the exam ends, the results follow. */
export function Exam({ catalog, progress }: { catalog: Question[]; progress: Progress }) {
  const { exam, state, attempts } = progress;
  const changeAndFocus = useChangeAndFocus();
  const heading = useRef<View>(null); // of what is on screen

  // The last exam on screen. It can end here or by time.
  const [shownExam, setShownExam] = useState(exam?.startedAt);
  if (exam && exam.startedAt !== shownExam) setShownExam(exam.startedAt);

  function handleStart() {
    if (state) changeAndFocus(() => startExam(catalog, state), heading, "top");
  }

  function finish(startedAt: number) {
    const attempt = submitExam(catalog, startedAt);
    if (!attempt) return;
    if (isPassed(attempt.score)) void vibrate("success");
    markExam(attempt);
  }

  function handleCancel(shown: RunningExam) {
    if (remainingMs(shown, Date.now()) === 0) {
      finish(shown.startedAt); // The time was over first.
      return;
    }
    changeAndFocus(() => discardExam(shown.startedAt), heading, "top");
  }

  if (!exam) {
    const newest = attempts.at(-1);
    if (newest && newest.startedAt === shownExam) return <ToResults attempt={newest} />;
    return (
      <ExamStart
        progress={progress}
        headingRef={heading}
        onStart={() => firstTap(handleStart)}
      />
    );
  }
  const question = catalog.find(({ id }) => id === exam.questionIds[exam.position]);
  if (!question || !isIntact(exam, catalog)) {
    return <BrokenExam onDiscard={() => firstTap(() => handleCancel(exam))} />;
  }
  return (
    <ExamSession
      key={exam.startedAt}
      exam={exam}
      question={question}
      heading={heading}
      changeAndFocus={changeAndFocus}
      onFinish={() => finish(exam.startedAt)}
      onCancel={() => handleCancel(exam)}
    />
  );
}

/** The results take the place of the exam, so that nobody can go back into it. */
function ToResults({ attempt }: { attempt: ExamAttempt }) {
  const t = useT();

  const openInTab = useOpenInTab();

  const leave = useEffectEvent(() => {
    openInTab("/test/results");
    const result = [
      isTimeOver(attempt) && t("pages.results.timeOver"),
      `${t(isPassed(attempt.score) ? "pages.results.passed" : "pages.results.failed")}.`,
      t("pages.results.score", { score: attempt.score, total: attempt.questionIds.length }),
    ];
    AccessibilityInfo.announceForAccessibilityWithOptions(result.filter(Boolean).join(" "), {
      queue: true,
    });
  });
  useEffect(() => leave(), []);

  return null;
}

/** A question of the exam is no longer in the catalog (D22). */
function BrokenExam({ onDiscard }: { onDiscard: () => void }) {
  const t = useT();
  const { ink } = useTheme();

  return (
    <Screen bar={<Button onPress={onDiscard}>{t("pages.exam.broken.button")}</Button>}>
      <Text style={[styles.text, { color: ink }]}>{t("pages.exam.broken.text")}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 16, lineHeight: 24 },
});
