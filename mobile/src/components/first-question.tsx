import { useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { FACTS } from "../../../src/content-facts";
import { useT } from "../../../src/i18n";
import { firstTap } from "../first-tap";
import { vibrate } from "../haptics";
import { useOpenInTab } from "../open";
import { useChangeAndFocus, useShowSolution } from "../scroll";
import { AnswerFeedback } from "./answer-feedback";
import { Box } from "./box";
import { BoxHeading } from "./box-heading";
import { Button } from "./button";
import { QuestionView } from "./question-view";
import { BoxInset } from "./text";

const QUESTION = FACTS.firstQuestion;
const IN_BOX = 44; // padding and border of the box

/** One real question for new users, only to try. The answer is not saved (D53). */
export function FirstQuestion() {
  const t = useT();
  const openInTab = useOpenInTab();
  const changeAndFocus = useChangeAndFocus();
  const feedback = useRef<View>(null);
  const [chosen, setChosen] = useState<number | null>(null);

  // Further than QuestionView: the ways to go on come into view too, but the result stays.
  const choices = useRef<View>(null);
  useShowSolution(chosen !== null, QUESTION.id, choices, feedback);

  function handleChoose(index: number) {
    void vibrate(index === QUESTION.correctIndex ? "right" : "wrong");
    changeAndFocus(() => setChosen(index), feedback, "stay");
  }

  return (
    <BoxInset value={IN_BOX}>
      <Box>
        <View style={styles.heading}>
          <BoxHeading>{t("pages.home.question")}</BoxHeading>
        </View>
        <QuestionView
          question={QUESTION}
          {...(chosen === null ? { onChoose: handleChoose } : { chosen })}
          feedback={
            chosen !== null && (
              <AnswerFeedback question={QUESTION} chosen={chosen} feedbackRef={feedback} />
            )
          }
        />
        {chosen !== null && (
          <View ref={choices} style={styles.choices}>
            <BoxHeading>{t("pages.home.choose")}</BoxHeading>
            <Button kind="main" onPress={() => firstTap(() => openInTab("/test"))}>
              {t("pages.home.toTest")}
            </Button>
            <Button onPress={() => firstTap(() => openInTab("/b1"))}>{t("pages.home.toB1")}</Button>
          </View>
        )}
      </Box>
    </BoxInset>
  );
}

const styles = StyleSheet.create({
  heading: { marginBottom: 12 },
  choices: { gap: 12, marginTop: 24 },
});
