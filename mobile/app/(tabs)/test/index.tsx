import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { useCatalog } from "../../../../src/citizenship/catalog";
import {
  closePracticeSession,
  startNextPractice,
} from "../../../../src/citizenship/practice-session";
import { countAnswered, countWrong } from "../../../../src/citizenship/stats";
import { questionTotal } from "../../../../src/content-facts";
import { useT } from "../../../../src/i18n";
import { useProgress } from "../../../../src/progress";
import { Box } from "../../../src/components/box";
import { Button } from "../../../src/components/button";
import { NameValue } from "../../../src/components/name-value";
import { ProgressBar } from "../../../src/components/progress-bar";
import { IN_ROW, Row, ROW_SCALE, RowBox } from "../../../src/components/rows";
import { RunningExamNote } from "../../../src/components/running-exam-note";
import { StartScreen } from "../../../src/components/start-screen";
import { StateLine } from "../../../src/components/state-line";
import { Text, WholeWords } from "../../../src/components/text";
import { firstTap } from "../../../src/first-tap";
import { useTheme } from "../../../src/theme";

/** To the start screen. All answers of a running session are saved already. */
function choose() {
  closePracticeSession();
  router.navigate("/practice");
}

export default function CitizenshipTest() {
  const t = useT();
  const { muted } = useTheme();
  const progress = useProgress()?.progress;
  const answered = progress ? countAnswered(progress) : 0;
  const wrong = progress ? countWrong(progress) : 0;
  const hasResults = answered > 0 || !!progress?.attempts.length;

  return (
    <StartScreen heading={t("pages.test.heading")} german={t("pages.test.german")} hasNote>
      <PracticeBox answered={answered} />
      {/* Next to the exam, which needs it. Practice works without (D52). */}
      <StateLine />
      <RowBox>
        <Row onPress={() => router.navigate("/exam")}>
          <Name>{t("pages.test.exam.name")}</Name>
          <Text style={[styles.text, { color: muted }]}>{t("pages.test.exam.text")}</Text>
          <RunningExamNote />
        </Row>
        {answered > 0 && (
          <Row hasLine onPress={choose}>
            <Name>{t("pages.test.choose")}</Name>
          </Row>
        )}
        <Row hasLine onPress={() => router.navigate("/study")}>
          <Name>{t("pages.study.heading")}</Name>
        </Row>
        <Row hasLine onPress={() => router.navigate("/test/review")}>
          {wrong > 0 ? (
            <NameValue
              name={t("pages.review.heading")}
              value={t("pages.test.wrong", { number: wrong })}
              inset={IN_ROW}
              maxScale={ROW_SCALE}
            />
          ) : (
            <Name>{t("pages.review.heading")}</Name>
          )}
        </Row>
        {hasResults && (
          <Row hasLine onPress={() => router.navigate("/test/results")}>
            <Name>{t("pages.test.toResults")}</Name>
          </Row>
        )}
      </RowBox>
    </StartScreen>
  );
}

/** How far the user is, and one button that goes on at once. */
function PracticeBox({ answered }: { answered: number }) {
  const t = useT();
  const { ink } = useTheme();
  const { questions } = useCatalog();
  const progress = useProgress()?.progress;
  const total = questionTotal(progress?.state ?? null);

  function practice() {
    if (progress) startNextPractice(questions, progress);
    router.navigate("/practice");
  }

  return (
    <Box>
      <WholeWords inset={76} style={[styles.answered, { color: ink }]}>
        {t("pages.test.answered", { number: answered, total })}
      </WholeWords>
      <ProgressBar value={answered} max={total} />
      <View style={styles.main}>
        <Button kind="main" onPress={() => firstTap(practice)}>
          {t(answered > 0 ? "pages.test.continue" : "pages.test.start")}
        </Button>
      </View>
    </Box>
  );
}

function Name({ children }: { children: string }) {
  const { ink } = useTheme();

  return (
    <WholeWords inset={IN_ROW} style={[styles.text, styles.bold, { color: ink }]}>
      {children}
    </WholeWords>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 16, lineHeight: 24 },
  bold: { fontWeight: "700" },
  answered: { marginBottom: 4, fontSize: 18, lineHeight: 26, fontWeight: "700" },
  main: { marginTop: 12 },
});
