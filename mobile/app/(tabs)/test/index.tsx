import { router } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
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
import { Button, TextButton } from "../../../src/components/button";
import { ProgressBar } from "../../../src/components/progress-bar";
import { RunningExamNote } from "../../../src/components/running-exam-note";
import { StartScreen } from "../../../src/components/start-screen";
import { StateLine } from "../../../src/components/state-line";
import { Text, WholeWords } from "../../../src/components/text";
import { firstTap } from "../../../src/first-tap";
import { useTheme } from "../../../src/theme";

export default function CitizenshipTest() {
  const t = useT();
  const { ink, muted, card, line } = useTheme();
  const progress = useProgress()?.progress;
  const wrong = progress ? countWrong(progress) : 0;

  return (
    <StartScreen
      heading={t("pages.test.heading")}
      german={t("pages.test.german")}
      footer="note"
    >
      <PracticeBox />
      {/* Next to the exam, which needs it. Practice works without (D52). */}
      <StateLine />
      <View style={[styles.list, { backgroundColor: card, borderColor: line }]}>
        <Row href="/exam" name={t("pages.test.exam.name")}>
          <Text style={[styles.text, { color: muted }]}>{t("pages.test.exam.text")}</Text>
          <RunningExamNote />
        </Row>
        <Row href="/study" name={t("pages.study.heading")} hasLine />
        <Row href="/test/review" name={t("pages.review.heading")} hasLine>
          {wrong > 0 && (
            <Text style={[styles.text, styles.bold, { color: ink }]}>
              {t("pages.test.wrong", { number: wrong })}
            </Text>
          )}
        </Row>
      </View>
    </StartScreen>
  );
}

/** How far the user is, and one button that goes on at once. */
function PracticeBox() {
  const t = useT();
  const { ink } = useTheme();
  const { questions } = useCatalog();
  const progress = useProgress()?.progress;
  const answered = progress ? countAnswered(progress) : 0;
  const total = questionTotal(progress?.state ?? null);
  const hasResults = answered > 0 || !!progress?.attempts.length;

  function practice() {
    if (progress) startNextPractice(questions, progress);
    router.navigate("/practice");
  }

  /** To the start screen. All answers of a running session are saved already. */
  function choose() {
    closePracticeSession();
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
      {hasResults && (
        <View style={styles.links}>
          {answered > 0 && (
            <TextButton onPress={() => firstTap(choose)}>{t("pages.test.choose")}</TextButton>
          )}
          <TextButton onPress={() => firstTap(() => router.navigate("/test/results"))}>
            {t("pages.test.toResults")}
          </TextButton>
        </View>
      )}
    </Box>
  );
}

function Row({
  href,
  name,
  hasLine = false,
  children,
}: {
  href: "/exam" | "/study" | "/test/review";
  name: string;
  hasLine?: boolean; // above
  children?: ReactNode;
}) {
  const { link, line } = useTheme();

  return (
    <Pressable
      role="button"
      onPress={() => firstTap(() => router.navigate(href))}
      style={({ pressed }) => [
        styles.row,
        hasLine && { borderTopWidth: 2, borderColor: line },
        pressed && styles.pressed,
      ]}
    >
      <WholeWords inset={76} style={[styles.text, styles.name, { color: link }]}>
        {name}
      </WholeWords>
      {children && <View>{children}</View>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 16, lineHeight: 24 },
  bold: { fontWeight: "700" },
  answered: { marginBottom: 4, fontSize: 18, lineHeight: 26, fontWeight: "700" },
  main: { marginTop: 12 },
  links: { flexDirection: "row", flexWrap: "wrap", columnGap: 24, marginBottom: -12 },
  list: { borderWidth: 2, borderRadius: 16 },
  row: {
    minHeight: 56,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: 16,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  name: { fontWeight: "700", textDecorationLine: "underline" },
  pressed: { opacity: 0.6 },
});
