import { StyleSheet, useWindowDimensions, View } from "react-native";
import { capital } from "../../../src/b1/game";
import { useT } from "../../../src/i18n";
import { useTheme } from "../theme";
import { Motion } from "./motion";
import { Text } from "./text";

const GAP = 3;
const MAX_WIDTH = 40;

/**
 * The word, one box for each letter. After the end, letters that were not found have a
 * dashed box. The boxes shrink, so that 12 letters fit beside each other at 320.
 */
export function LetterBoxes({
  word,
  isReflexive,
  guesses,
  isOver,
}: {
  word: string; // without "sich"
  isReflexive: boolean;
  guesses: string[];
  isOver: boolean;
}) {
  const t = useT();
  const { ink, muted, card, page, correct, wrong } = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const boxes = [...word.toLowerCase()].map((letter) => {
    const isFound = guesses.includes(letter);
    return { isFound, shown: isFound || isOver ? capital(letter) : "" };
  });
  const count = boxes.length;
  const fontSize = count > 9 ? 16 : 20;
  const room = width - 32 - (isReflexive ? 44 * fontScale : 0) + GAP;
  const boxWidth = Math.max(
    Math.min(Math.floor(room / count) - GAP, MAX_WIDTH),
    Math.ceil(1.2 * fontSize * fontScale), // then they also go below each other
  );
  const boxHeight = Math.max(40, Math.ceil(1.6 * fontSize * fontScale));

  const name = boxes.some(({ shown }) => shown)
    ? t("pages.game.word", {
        count,
        letters: boxes.map(({ shown }) => shown || t("pages.game.blank")).join(", "),
      })
    : t("pages.game.length", { count });

  return (
    <View accessible aria-label={isReflexive ? `sich, ${name}` : name} style={styles.word}>
      {isReflexive && <Text style={[styles.reflexive, { color: ink }]}>sich</Text>}
      {boxes.map(({ isFound, shown }, index) => (
        <Motion key={index} kind="pop" isOn={isFound}>
          <View
            style={[
              styles.box,
              { width: boxWidth, height: boxHeight },
              isFound
                ? { borderColor: correct, backgroundColor: correct }
                : isOver
                  ? { borderColor: wrong, borderStyle: "dashed" }
                  : { borderColor: muted, backgroundColor: card },
            ]}
          >
            <Text style={[styles.letter, { fontSize, color: isFound ? page : wrong }]}>{shown}</Text>
          </View>
        </Motion>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  word: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    gap: GAP,
  },
  reflexive: { marginRight: 4, fontSize: 16, lineHeight: 24, fontWeight: "700" },
  box: { alignItems: "center", justifyContent: "center", borderWidth: 2, borderRadius: 6 },
  letter: { fontWeight: "700" },
});
