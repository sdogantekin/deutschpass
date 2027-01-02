import { router } from "expo-router";
import type { Ref } from "react";
import { StyleSheet, type View } from "react-native";
import type { Tip } from "../../../src/b1/tip";
import { isRight, praiseFor } from "../../../src/b1/tip-answer";
import { nextTip } from "../../../src/b1/tip-progress";
import { useLanguage, useT } from "../../../src/i18n";
import { firstTap } from "../first-tap";
import { openNextLesson, useOpenInTab } from "../open";
import { useTheme } from "../theme";
import { useReminderQuestion } from "../use-reminders";
import { useLearner } from "../use-learner";
import { Button } from "./button";
import { Celebration } from "./celebration";
import { NextLesson } from "./next-lesson";
import { PlainRow, RowBox } from "./rows";
import { ScoreBox } from "./score-box";
import { Screen } from "./screen";
import { StreakMoment } from "./streak-moment";
import { WholeWords } from "./text";

/** After the last question, with one main thing to do next (D56). */
export function LessonResult({
  tip,
  answers,
  headingRef,
  onAgain,
}: {
  tip: Tip;
  answers: string[];
  headingRef: Ref<View>;
  onAgain: () => void;
}) {
  const t = useT();
  const language = useLanguage();
  const { ink } = useTheme();
  const next = nextTip(useLearner().progress.tips, tip);
  const signs = tip.exercises.map((exercise, index) => isRight(exercise, answers[index]));
  const praise = praiseFor(tip, answers);
  const isFew = praise === "few";

  useReminderQuestion();
  const openInTab = useOpenInTab();
  const back = () => router.back(); // the lesson is right below
  const goOn = () => (next ? openNextLesson(next.slug) : openInTab("/b1/lessons"));

  return (
    <Screen
      bar={
        <Button kind="main" onPress={() => firstTap(isFew ? back : goOn)}>
          {t(
            isFew
              ? "pages.tip.result.toRules"
              : next
                ? "pages.tips.start"
                : "pages.tip.result.toList",
          )}
        </Button>
      }
    >
      <ScoreBox
        signs={signs}
        of={answers}
        headingRef={headingRef}
        praise={t(`pages.tip.result.${praise}`)}
      >
        <Celebration occasion={`lesson ${tip.slug}`} />
      </ScoreBox>
      <StreakMoment />
      <RowBox>
        <PlainRow onPress={onAgain}>{t("pages.tip.result.again")}</PlainRow>
        <PlainRow hasLine onPress={isFew ? goOn : back}>
          {isFew
            ? t(next ? "pages.tips.next" : "pages.tip.result.toList")
            : t("pages.tip.back")}
        </PlainRow>
      </RowBox>
      {!isFew &&
        (next ? (
          <NextLesson title={next.title[language]} inset={32} />
        ) : (
          <WholeWords inset={32} style={[styles.allDone, { color: ink }]}>
            {t("pages.tip.result.allDone")}
          </WholeWords>
        ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  allDone: { fontSize: 16, lineHeight: 24, fontWeight: "700" },
});
