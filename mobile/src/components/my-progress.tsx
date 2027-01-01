import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { deckStats } from "../../../src/b1/stats";
import { tipProgress } from "../../../src/b1/tip-progress";
import { countAnswered, countWrong } from "../../../src/citizenship/stats";
import { CARD_IDS, questionTotal } from "../../../src/content-facts";
import { useT } from "../../../src/i18n";
import { firstTap } from "../first-tap";
import { useOpenInTab } from "../open";
import { useTheme } from "../theme";
import { useLearner } from "../use-learner";
import { Box, IN_BOX } from "./box";
import { BoxHeading } from "./box-heading";
import { Button, SmallButton } from "./button";
import { ExamAverage } from "./exam-average";
import { ExamChart } from "./exam-chart";
import { NameValue } from "./name-value";
import { PracticeDays } from "./practice-days";
import { ProgressBar } from "./progress-bar";
import { WholeWords } from "./text";
import { WordStages } from "./word-stages";

/** What a user has reached in both sections (D65). */
export function MyProgress() {
  return (
    <>
      <TestBox />
      <GermanBox />
      <PracticeDays />
    </>
  );
}

/** For new users: both ways to start. */
export function NoProgress() {
  const t = useT();
  const { ink } = useTheme();
  const openInTab = useOpenInTab();

  return (
    <View style={styles.start}>
      <WholeWords inset={32} style={[styles.empty, { color: ink }]}>
        {t("pages.progress.empty")}
      </WholeWords>
      <Button kind="main" onPress={() => firstTap(() => openInTab("/test"))}>
        {t("pages.home.toTest")}
      </Button>
      <Button onPress={() => firstTap(() => openInTab("/b1"))}>{t("pages.home.toB1")}</Button>
    </View>
  );
}

function TestBox() {
  const t = useT();
  const { ink } = useTheme();
  const { progress } = useLearner();
  const openInTab = useOpenInTab();
  const { attempts, state } = progress;
  const number = countAnswered(progress);
  const total = questionTotal(state);
  const wrong = countWrong(progress);
  const hasExams = attempts.length > 0;

  return (
    <Box>
      <BoxHeading inset={IN_BOX}>{t("pages.test.heading")}</BoxHeading>
      {hasExams && (
        <>
          <WholeWords
            inset={IN_BOX}
            maxScale={2.4} // not larger than the heading of the box
            role="heading"
            style={[styles.text, styles.bold, { color: ink }]}
          >
            {t("pages.progress.exams")}
          </WholeWords>
          <ExamChart attempts={attempts} />
          {/* The score of a single exam is on its bar. */}
          {attempts.length > 1 && <ExamAverage attempts={attempts} />}
        </>
      )}
      {!hasExams && number > 0 && (
        <>
          <WholeWords inset={IN_BOX} style={[styles.text, { color: ink }]}>
            {t("pages.test.answered", { number, total })}
          </WholeWords>
          <ProgressBar value={number} max={total} />
        </>
      )}
      {wrong > 0 && (
        <View style={styles.button}>
          <Button onPress={() => firstTap(() => openInTab("/test/review"))}>
            {t("pages.progress.wrong", { count: wrong })}
          </Button>
        </View>
      )}
      {hasExams ? (
        <SmallButton onPress={() => firstTap(() => openInTab("/test/results"))}>
          {t("pages.progress.results")}
        </SmallButton>
      ) : number > 0 ? (
        <SmallButton onPress={() => firstTap(() => router.navigate("/exam"))}>
          {t("pages.results.toExam")}
        </SmallButton>
      ) : (
        <View style={styles.button}>
          <Button onPress={() => firstTap(() => openInTab("/test"))}>{t("pages.home.toTest")}</Button>
        </View>
      )}
    </Box>
  );
}

function GermanBox() {
  const t = useT();
  const { progress, today } = useLearner();
  const openInTab = useOpenInTab();
  const { known, learning } = deckStats(CARD_IDS, progress.cards, today);
  const lessons = tipProgress(progress.tips);
  const isStarted =
    Object.keys(progress.cards).length > 0 || Object.keys(progress.tips).length > 0;

  return (
    <Box>
      <BoxHeading inset={IN_BOX}>{t("pages.b1.heading")}</BoxHeading>
      {isStarted ? (
        <>
          <View accessible>
            <NameValue
              name={t("pages.progress.words")}
              value={`${known + learning} / ${CARD_IDS.length}`}
              inset={IN_BOX}
            />
          </View>
          {known + learning > 0 && (
            <WordStages known={known} learning={learning} total={CARD_IDS.length} />
          )}
          <View style={styles.lessons}>
            <View accessible>
              <NameValue
                name={t("pages.tips.heading")}
                value={`${lessons.number} / ${lessons.total}`}
                inset={IN_BOX}
              />
            </View>
            {lessons.number > 0 && <ProgressBar value={lessons.number} max={lessons.total} />}
          </View>
        </>
      ) : (
        <View style={styles.button}>
          <Button onPress={() => firstTap(() => openInTab("/b1"))}>{t("pages.home.toB1")}</Button>
        </View>
      )}
    </Box>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 16, lineHeight: 24 },
  bold: { fontWeight: "700" },
  start: { gap: 12 },
  empty: { fontSize: 18, lineHeight: 26 },
  button: { marginTop: 12 },
  lessons: { gap: 4, marginTop: 8 },
});
