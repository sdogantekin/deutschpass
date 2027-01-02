import { Pressable, StyleSheet, View } from "react-native";
import type { Exercise } from "../../../src/b1/tip";
import { wordsOf, wrongIndex } from "../../../src/b1/tip-answer";
import { useT } from "../../../src/i18n";
import { useTheme } from "../theme";
import { CornerMark, TILE_INSET, TILES } from "./tiles";
import { WholeWords } from "./text";

/** A sentence with one wrong word. The first tap on a word is the answer. */
export function ExerciseMistake({
  exercise,
  answer,
  onAnswer,
}: {
  exercise: Extract<Exercise, { kind: "mistake" }>;
  answer: string | undefined; // the index of the word
  onAnswer: (answer: string) => void;
}) {
  const t = useT();
  const { ink, muted, card, line, correct, wrong } = useTheme();
  const searched = wrongIndex(exercise);

  return (
    <View style={TILES.row}>
      {wordsOf(exercise).map((word, index) => {
        if (answer === undefined) {
          return (
            <Pressable
              key={index}
              role="button"
              accessibilityLanguage="de"
              onPress={() => onAnswer(String(index))}
              style={({ pressed }) => [
                TILES.tile,
                { backgroundColor: card, borderColor: pressed ? ink : muted },
              ]}
            >
              <WholeWords inset={TILE_INSET} style={[TILES.text, { color: ink }]}>
                {word}
              </WholeWords>
            </Pressable>
          );
        }
        // The sign is only on the user's word: a check mark if it was the wrong one.
        const isSearched = index === searched;
        const isChosen = index === Number(answer);
        const isMarked = isSearched || isChosen;
        const color = !isMarked ? line : !isChosen ? ink : isSearched ? correct : wrong;
        const role = t(
          isSearched ? "pages.tip.exercise.wrongWord" : "pages.tip.exercise.yourChoice",
        );
        return (
          <View
            key={index}
            accessible
            aria-label={isMarked ? `${word}, ${role}` : word}
            accessibilityLanguage={isMarked ? undefined : "de"}
            style={[TILES.tile, { backgroundColor: card, borderColor: color }]}
          >
            <WholeWords
              inset={TILE_INSET}
              style={[
                TILES.text,
                isSearched && styles.searched,
                { color: isMarked ? ink : muted },
              ]}
            >
              {word}
            </WholeWords>
            {isChosen && <CornerMark isRight={isSearched} />}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  searched: { textDecorationLine: "line-through" },
});
