import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { startNextPractice } from "../../../src/citizenship/practice-session";
import { useCatalog } from "../../../src/citizenship/catalog";
import { useRemainingSeconds } from "../../../src/citizenship/use-remaining-seconds";
import {
  examStep,
  homeNumbers,
  homeStep,
  lastExamText,
  type HomeStep,
} from "../../../src/components/home-text";
import { useLanguage, useT } from "../../../src/i18n";
import type { RunningExam } from "../../../src/progress";
import { firstTap } from "../first-tap";
import { openLesson, useOpenInTab } from "../open";
import { useTheme } from "../theme";
import { useLearner } from "../use-learner";
import { useMixed } from "../use-mixed";
import { Button } from "./button";
import { DarkBox } from "./dark-box";
import { SectionBox, SectionPart } from "./section-box";
import { Streak } from "./streak";
import { WholeWords } from "./text";
import { Week } from "./week";

const IN_DARK_BOX = 72;

/** For returning users: the week, one thing to go on with, and the parts of both sections (D51). */
export function HomeToday() {
  const t = useT();
  const language = useLanguage();
  const { progress, today } = useLearner();
  const openInTab = useOpenInTab();
  const { questions, words, lessons, mistakes } = homeNumbers(progress, today);

  return (
    <>
      {(progress.cardDay || Object.keys(progress.tips).length > 0) && (
        <View style={styles.week}>
          <Streak />
          <Week />
        </View>
      )}
      {progress.exam ? (
        <ExamStep exam={progress.exam} />
      ) : (
        <NextStep step={homeStep(t, language, progress, today)} />
      )}
      <SectionBox section="test">
        <SectionPart
          name={t("pages.practice.heading")}
          text={t("pages.home.questions", questions)}
          value={questions.number}
          max={questions.total}
          onPress={() => router.navigate("/practice")}
        />
        {mistakes > 0 && (
          <SectionPart
            name={t("pages.home.mistakes")}
            text={t("pages.home.mistakesCount", { count: mistakes })}
            onPress={() => openInTab("/test/review")}
          />
        )}
        <SectionPart
          name={t("pages.exam.heading")}
          text={lastExamText(t, progress.attempts.at(-1))}
          onPress={() => router.navigate("/exam")}
        />
      </SectionBox>
      <SectionBox section="b1">
        <SectionPart
          name={t("pages.home.flashcards")}
          text={t("pages.home.words", words)}
          value={words.number}
          max={words.total}
          onPress={() => openInTab("/b1")}
        />
        <SectionPart
          name={t("pages.tips.heading")}
          text={`${lessons.number} / ${lessons.total}`}
          value={lessons.number}
          max={lessons.total}
          onPress={() => openInTab("/b1/lessons")}
        />
      </SectionBox>
    </>
  );
}

function ExamStep({ exam }: { exam: RunningExam }) {
  return <NextStep step={examStep(useT(), exam, useRemainingSeconds(exam))} />;
}

function NextStep({ step: { label, name, text, to, button } }: { step: HomeStep }) {
  const { darkBox } = useTheme();
  const { questions } = useCatalog();
  const { progress, today } = useLearner();
  const { openMixed } = useMixed();
  const openInTab = useOpenInTab();

  /** Practice and cards start at once. */
  function open() {
    if (to === "cards") return openMixed(homeNumbers(progress, today).offer.fresh);
    if (to === "review") return openInTab("/test/review");
    if (to === "exam") return router.navigate("/exam");
    if (to === "practice") {
      startNextPractice(questions, progress);
      return router.navigate("/practice");
    }
    openLesson(to.slice("b1/lessons/".length));
  }

  return (
    <DarkBox>
      <WholeWords inset={IN_DARK_BOX} style={[styles.label, { color: darkBox.link }]}>
        {label}
      </WholeWords>
      <WholeWords
        inset={IN_DARK_BOX}
        isLarge
        role="heading"
        style={[styles.name, { color: darkBox.ink }]}
      >
        {name}
      </WholeWords>
      <WholeWords inset={IN_DARK_BOX} marks={{}} style={[styles.text, { color: darkBox.muted }]}>
        {text}
      </WholeWords>
      <View style={styles.button}>
        <Button kind="onDark" onPress={() => firstTap(open)}>
          {button}
        </Button>
      </View>
    </DarkBox>
  );
}

const styles = StyleSheet.create({
  week: { gap: 12 },
  label: { fontSize: 14, lineHeight: 20, fontWeight: "700" },
  name: { marginTop: 4, fontSize: 24, lineHeight: 32, fontWeight: "700" },
  text: { marginTop: 4, fontSize: 16, lineHeight: 24 },
  button: { marginTop: 16 },
});
