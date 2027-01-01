import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef } from "react";
import { StyleSheet, View } from "react-native";
import { mistakesOf } from "../../../src/citizenship/attempt";
import { countPractice } from "../../../src/citizenship/practice";
import type { Question } from "../../../src/citizenship/question";
import { useT } from "../../../src/i18n";
import type { Progress } from "../../../src/progress";
import { firstTap } from "../first-tap";
import { markExamShown } from "../rating";
import { useChangeAndFocus } from "../scroll";
import { useTheme } from "../theme";
import { useReminderQuestion } from "../use-reminders";
import { AttemptSummary } from "./attempt-summary";
import { BoxHeading } from "./box-heading";
import { Button, TextButton } from "./button";
import { ExamHistory } from "./exam-history";
import { MistakeList } from "./mistake-list";
import { Screen } from "./screen";
import { TestProgress } from "./test-progress";
import { Text } from "./text";

const open = (href: "/test/review" | "/practice" | "/exam") => () =>
  firstTap(() => router.navigate(href));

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
        <Button onPress={open("/exam")}>{t("pages.results.toExam")}</Button>
      </Screen>
    );
  }
  const { wrong, unanswered } = mistakesOf(newest, catalog);
  const total = newest.questionIds.length;
  // As on the review screen. Since this exam, its mistakes may have left the list.
  const canReview =
    countPractice(catalog, progress, { scope: "mixed", filter: "wrong", order: "sequential" }) > 0;

  return (
    // The key brings the next exam to the top, because this screen stays alive in its tab.
    <Screen key={newest.startedAt}>
      <AttemptSummary attempt={newest} />
      <View style={styles.next}>
        <BoxHeading>{t("pages.results.next")}</BoxHeading>
        {canReview && <Button onPress={open("/test/review")}>{t("pages.results.review")}</Button>}
        <Button onPress={open("/practice")}>{t("pages.results.practice")}</Button>
        <Button onPress={open("/exam")}>{t("pages.results.newExam")}</Button>
        <TextButton onPress={() => changeAndFocus(() => {}, history)}>
          {t("pages.results.toHistory")}
        </TextButton>
      </View>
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
  next: { gap: 12 },
  text: { fontSize: 16, lineHeight: 24 },
});
