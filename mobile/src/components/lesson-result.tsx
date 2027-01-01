import { router } from "expo-router";
import type { Ref } from "react";
import { StyleSheet, View } from "react-native";
import type { Tip } from "../../../src/b1/tip";
import { isRight, praiseFor } from "../../../src/b1/tip-answer";
import { nextTip } from "../../../src/b1/tip-progress";
import { useLanguage, useT } from "../../../src/i18n";
import { firstTap } from "../first-tap";
import { openNextLesson, useOpenInTab } from "../open";
import { useTheme } from "../theme";
import { useReminderQuestion } from "../use-reminders";
import { useLearner } from "../use-learner";
import { Button, TextButton } from "./button";
import { Celebration } from "./celebration";
import { CountUp } from "./count-up";
import { DarkBox } from "./dark-box";
import { MarkIcon } from "./mark-icon";
import { NextLesson } from "./next-lesson";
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
  const { ink, darkBox } = useTheme();
  const next = nextTip(useLearner().progress.tips, tip);
  const signs = tip.exercises.map((exercise, index) => isRight(exercise, answers[index]));
  const total = signs.length;
  const number = signs.filter(Boolean).length;
  const praise = praiseFor(tip, answers);
  const isFew = praise === "few";
  const scoreText = (shown: number) => t("pages.tip.result.score", { number: shown, total });

  useReminderQuestion();
  const openInTab = useOpenInTab();
  const back = () => firstTap(() => router.back()); // the lesson is right below
  const goOn = () => firstTap(() => (next ? openNextLesson(next.slug) : openInTab("/b1/lessons")));

  return (
    <Screen
      bar={
        <Button kind="main" onPress={isFew ? back : goOn}>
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
      <DarkBox>
        <Celebration occasion={`lesson ${tip.slug}`} />
        {/* The heading says the same. */}
        <View aria-hidden style={styles.signs}>
          {signs.map((right, index) => (
            <View
              key={index}
              style={[
                styles.sign,
                right
                  ? { borderColor: darkBox.link, backgroundColor: darkBox.link }
                  : { borderColor: darkBox.muted },
              ]}
            >
              <MarkIcon isWrong={!right} color={right ? darkBox.page : darkBox.muted} />
            </View>
          ))}
        </View>
        <CountUp value={number} of={answers}>
          {(shown) => (
            <WholeWords
              ref={headingRef}
              inset={72}
              isLarge
              role="heading"
              aria-label={scoreText(number)}
              style={[styles.score, { color: darkBox.ink }]}
            >
              {scoreText(shown)}
            </WholeWords>
          )}
        </CountUp>
        <WholeWords inset={72} style={[styles.praise, { color: darkBox.ink }]}>
          {t(`pages.tip.result.${praise}`)}
        </WholeWords>
      </DarkBox>
      <StreakMoment />
      <View>
        <TextButton onPress={onAgain}>{t("pages.tip.result.again")}</TextButton>
        {isFew ? (
          <TextButton onPress={goOn}>
            {t(next ? "pages.tips.next" : "pages.tip.result.toList")}
          </TextButton>
        ) : (
          <TextButton onPress={back}>{t("pages.tip.back")}</TextButton>
        )}
      </View>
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
  signs: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 },
  sign: { padding: 6, borderWidth: 2, borderRadius: 20 },
  score: { marginTop: 12, fontSize: 30, lineHeight: 36, fontWeight: "700", textAlign: "center" },
  praise: { marginTop: 4, fontSize: 18, lineHeight: 26, textAlign: "center" },
  allDone: { fontSize: 16, lineHeight: 24, fontWeight: "700" },
});
