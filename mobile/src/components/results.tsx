import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef } from "react";
import { StyleSheet, type View } from "react-native";
import { mistakesOf } from "../../../src/citizenship/attempt";
import { isPassed } from "../../../src/citizenship/exam";
import { selectPractice } from "../../../src/citizenship/practice";
import { startNextPractice } from "../../../src/citizenship/practice-session";
import type { Question } from "../../../src/citizenship/question";
import { useT } from "../../../src/i18n";
import type { Progress } from "../../../src/progress";
import { firstTap } from "../first-tap";
import { markExamShown } from "../rating";
import { useChangeAndFocus } from "../scroll";
import { useTheme } from "../theme";
import { useReminderQuestion } from "../use-reminders";
import { AttemptSummary } from "./attempt-summary";
import { Button } from "./button";
import { ExamHistory } from "./exam-history";
import { MistakeList } from "./mistake-list";
import { PlainRow, RowBox } from "./rows";
import { Screen } from "./screen";
import { TestProgress } from "./test-progress";
import { Text } from "./text";

const open = (href: "/test/review" | "/exam") => () => router.navigate(href);

/** The newest attempt in detail, the progress, then all attempts (D17, D48). */
export function Results({ catalog, progress }: { catalog: Question[]; progress: Progress }) {
  const t = useT();
  const { ink } = useTheme();
  const changeAndFocus = useChangeAndFocus();
  useReminderQuestion();
  const history = useRef<View>(null);
  const newest = progress.attempts.at(-1);
  useFocusEffect(
    useCallback(() => {
      if (newest) markExamShown(newest);
    }, [newest]),
  );

  if (!newest) {
    return (
      <Screen>
        <TestProgress catalog={catalog} progress={progress} />
        <Button kind="main" onPress={() => firstTap(open("/exam"))}>
          {t("pages.results.toExam")}
        </Button>
      </Screen>
    );
  }
  const { wrong, unanswered } = mistakesOf(newest, catalog);
  const total = newest.questionIds.length;
  // As on the review screen. Since this exam, its mistakes may have left the list.
  const onList = selectPractice(
    catalog,
    progress,
    { scope: "mixed", filter: "wrong", order: "sequential" },
    Math.random,
  );
  const canRepeat = wrong.some(({ question }) => onList.includes(question.id));
  /** At once, never the end of an older practice. */
  function openPractice() {
    startNextPractice(catalog, progress);
    router.navigate("/practice");
  }
  const actions = {
    newExam: open("/exam"),
    review: open("/test/review"),
    practice: openPractice,
  };
  const next = isPassed(newest.score) ? "newExam" : canRepeat ? "review" : "practice";

  return (
    // The key brings the next exam to the top, because this screen stays alive in its tab.
    <Screen
      key={newest.startedAt}
      bar={
        <Button kind="main" onPress={() => firstTap(actions[next])}>
          {t(`pages.results.${next}`)}
        </Button>
      }
    >
      <AttemptSummary attempt={newest} />
      <RowBox>
        {next !== "newExam" && (
          <PlainRow onPress={actions.newExam}>{t("pages.results.newExam")}</PlainRow>
        )}
        {next !== "practice" && (
          <PlainRow hasLine={next !== "newExam"} onPress={actions.practice}>
            {t("pages.results.practice")}
          </PlainRow>
        )}
        {/* Also the mistakes of other days, so with the name of that screen. */}
        {next !== "review" && onList.length > 0 && (
          <PlainRow hasLine onPress={actions.review}>
            {t("pages.review.heading")}
          </PlainRow>
        )}
        <PlainRow hasLine hasArrow={false} onPress={() => changeAndFocus(() => {}, history)}>
          {t("pages.results.toHistory")}
        </PlainRow>
      </RowBox>
      <TestProgress catalog={catalog} progress={progress} />
      {newest.score === total && (
        <Text style={[styles.text, { color: ink }]}>{t("pages.results.allCorrect")}</Text>
      )}
      <MistakeList heading={t("pages.results.wrong")} mistakes={wrong} total={total} />
      <MistakeList heading={t("pages.results.unanswered")} mistakes={unanswered} total={total} />
      <ExamHistory attempts={progress.attempts} headingRef={history} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 16, lineHeight: 24 },
});
