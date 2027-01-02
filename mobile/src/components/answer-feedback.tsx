import type { Ref } from "react";
import { StyleSheet, View } from "react-native";
import type { Question } from "../../../src/citizenship/question";
import { useT } from "../../../src/i18n";
import { useTheme } from "../theme";
import { Text, WholeWords } from "./text";

/** Whether the final answer was right. Gets the focus, so that it is read out once. */
export function AnswerFeedback({
  question,
  chosen,
  feedbackRef,
}: {
  question: Question;
  chosen: number;
  feedbackRef: Ref<View>;
}) {
  const t = useT();
  const { ink } = useTheme();
  const isCorrect = chosen === question.correctIndex;

  return (
    <View style={styles.feedback}>
      <Text ref={feedbackRef} style={[styles.text, styles.result, { color: ink }]}>
        {t(isCorrect ? "question.feedback.correct" : "question.feedback.wrong")}
      </Text>
      {!isCorrect && (
        // Two texts, because an iPhone reads each one in one language only.
        <View style={styles.solution}>
          <Text style={[styles.text, { color: ink }]}>{t("question.correctAnswer")}:</Text>
          <WholeWords
            inset={32}
            accessibilityLanguage="de"
            style={[styles.text, { color: ink }]}
          >
            {question.answers[question.correctIndex].de}
          </WholeWords>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  feedback: { marginTop: 20 },
  solution: { flexDirection: "row", flexWrap: "wrap", columnGap: 6 },
  text: { fontSize: 16, lineHeight: 24 },
  result: { fontWeight: "700" },
});
