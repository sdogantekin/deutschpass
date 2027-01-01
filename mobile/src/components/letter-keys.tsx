import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { capital, LETTERS } from "../../../src/b1/game";
import { useT } from "../../../src/i18n";
import { useTheme } from "../theme";
import { MarkIcon } from "./mark-icon";
import { Motion } from "./motion";
import { Text } from "./text";

const GAP = 4;

/** The letters in alphabetical order (D61), at the bottom for the thumbs. */
export function LetterKeys({
  word,
  guesses,
  onGuess,
}: {
  word: string;
  guesses: string[];
  onGuess: (letter: string) => void;
}) {
  const t = useT();
  const { ink, muted, card, page, line, correct, wrong } = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const letters = [...word.toLowerCase()];
  const room = width - 32 + GAP;
  const columns = Math.min(6, Math.floor(room / (24 * fontScale + GAP)));
  const size = {
    width: Math.floor(room / columns) - GAP,
    height: Math.max(48, Math.ceil(32 * fontScale)),
  };

  return (
    <View role="group" aria-label={t("pages.game.letters")} style={styles.keys}>
      {LETTERS.map((letter) => {
        const isUsed = guesses.includes(letter);
        const isRight = letters.includes(letter);
        const shown = capital(letter);
        const color = isRight ? correct : wrong;
        return (
          <Motion key={letter} kind={isRight ? "pop" : "shake"} isOn={isUsed}>
            <Pressable
              role="button"
              aria-disabled={isUsed}
              aria-label={
                isUsed ? `${shown}, ${t(isRight ? "pages.tip.right" : "pages.tip.wrong")}` : shown
              }
              accessibilityLanguage={isUsed ? undefined : "de"}
              onPress={() => onGuess(letter)}
              style={({ pressed }) => [
                styles.key,
                size,
                { borderColor: muted, backgroundColor: pressed && !isUsed ? line : card },
                isUsed &&
                  (isRight
                    ? { borderColor: color, backgroundColor: color }
                    : { borderColor: color, borderStyle: "dashed", backgroundColor: page }),
              ]}
            >
              <Text style={[styles.letter, { color: !isUsed ? ink : isRight ? page : wrong }]}>
                {shown}
              </Text>
              {isUsed && (
                <View style={styles.mark}>
                  <MarkIcon isWrong={!isRight} color={isRight ? page : wrong} size={12} />
                </View>
              )}
            </Pressable>
          </Motion>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  keys: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: GAP, marginTop: 8 },
  key: { alignItems: "center", justifyContent: "center", borderWidth: 2, borderRadius: 8 },
  letter: { fontSize: 18, fontWeight: "700" },
  mark: { position: "absolute", top: 2, right: 2 },
});
