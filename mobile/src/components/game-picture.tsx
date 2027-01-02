import { StyleSheet, View } from "react-native";
import { useTheme } from "../theme";
import { Hearts } from "./hearts";
import { Text } from "./text";

const SAMPLE = ["W", "O", "", "T"]; // "Wort", with one letter to find
const MAX_SCALE = 1.3; // only a picture, its letters stay in their boxes

/** Shows how the word game works. For a DarkBox. */
export function GamePicture() {
  const { darkBox, red } = useTheme();

  return (
    <View aria-hidden style={styles.picture}>
      <View style={styles.word}>
        {SAMPLE.map((letter, index) => (
          <View
            key={index}
            style={[
              styles.letter,
              letter
                ? { borderColor: darkBox.link, backgroundColor: darkBox.link }
                : { borderColor: darkBox.ink },
            ]}
          >
            <Text maxFontSizeMultiplier={MAX_SCALE} style={[styles.text, { color: darkBox.page }]}>
              {letter}
            </Text>
          </View>
        ))}
      </View>
      <Hearts left={5} full={red} empty={darkBox.muted} />
    </View>
  );
}

const styles = StyleSheet.create({
  picture: { alignItems: "center", gap: 16 },
  word: { flexDirection: "row", gap: 6 },
  letter: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderRadius: 6,
  },
  text: { fontSize: 24, lineHeight: 32, fontWeight: "700" },
});
