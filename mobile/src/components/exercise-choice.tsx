import { Pressable, StyleSheet, View } from "react-native";
import type { Exercise } from "../../../src/b1/tip";
import { optionsOf } from "../../../src/b1/tip-answer";
import { useT } from "../../../src/i18n";
import { useTheme } from "../theme";
import { MarkIcon } from "./mark-icon";
import { WholeWords } from "./text";

const INSET = 100; // screen, option, and sign

/** A gap to fill or a reply to choose. The first tap is the answer. */
export function ExerciseChoice({
  exercise,
  answer,
  onAnswer,
}: {
  exercise: Extract<Exercise, { kind: "gap" | "reply" }>;
  answer: string | undefined;
  onAnswer: (answer: string) => void;
}) {
  const t = useT();
  const { ink, muted, card, line, correct, wrong } = useTheme();

  return (
    <View style={styles.options}>
      {optionsOf(exercise).map((option) => {
        if (answer === undefined) {
          return (
            <Pressable
              key={option}
              role="button"
              accessibilityLanguage="de"
              onPress={() => onAnswer(option)}
              style={({ pressed }) => [
                styles.option,
                { backgroundColor: card, borderColor: pressed ? ink : muted },
              ]}
            >
              <WholeWords inset={INSET} style={[styles.text, { color: ink }]}>
                {option}
              </WholeWords>
            </Pressable>
          );
        }
        const isRight = option === exercise.answer;
        const isMarked = isRight || option === answer;
        const color = isRight ? correct : wrong;
        return (
          <View
            key={option}
            style={[styles.option, { backgroundColor: card, borderColor: isMarked ? color : line }]}
          >
            <WholeWords
              inset={INSET}
              accessibilityLanguage="de"
              style={[styles.text, isMarked && styles.bold, { color: isMarked ? ink : muted }]}
            >
              {option}
            </WholeWords>
            {isMarked && (
              <View
                accessible
                aria-label={t(isRight ? "pages.tip.right" : "pages.tip.wrong")}
                style={styles.sign}
              >
                <MarkIcon isWrong={!isRight} color={color} />
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  options: { gap: 8 },
  option: {
    minHeight: 48,
    justifyContent: "center",
    paddingLeft: 16,
    paddingRight: 44,
    paddingVertical: 10,
    borderWidth: 2,
    borderRadius: 12,
  },
  text: { fontSize: 16, lineHeight: 24 },
  bold: { fontWeight: "700" },
  sign: { position: "absolute", top: 0, bottom: 0, right: 12, justifyContent: "center" },
});
