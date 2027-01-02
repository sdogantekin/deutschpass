import { StyleSheet, View } from "react-native";
import type { B1Text } from "../../../src/b1/text";
import { useLanguage } from "../../../src/i18n";
import { useTheme } from "../theme";
import { Box, IN_BOX } from "./box";
import { WholeWords } from "./text";

/** The paragraphs of a text, each with its translation if wanted. */
export function GermanText({
  text: { paragraphs },
  isTranslated = false,
}: {
  text: B1Text;
  isTranslated?: boolean;
}) {
  const language = useLanguage();
  const { ink, muted } = useTheme();

  return (
    <Box>
      <View style={styles.paragraphs}>
        {paragraphs.map((paragraph) => (
          <View key={paragraph.de} style={styles.paragraph}>
            <WholeWords
              inset={IN_BOX}
              accessibilityLanguage="de"
              style={[styles.german, { color: ink }]}
            >
              {paragraph.de}
            </WholeWords>
            {isTranslated && (
              <WholeWords
                inset={IN_BOX}
                accessibilityLanguage={language}
                style={[styles.translation, { color: muted }]}
              >
                {paragraph[language]}
              </WholeWords>
            )}
          </View>
        ))}
      </View>
    </Box>
  );
}

const styles = StyleSheet.create({
  paragraphs: { gap: 12 },
  paragraph: { gap: 4 },
  german: { fontSize: 18, lineHeight: 28 },
  translation: { fontSize: 16, lineHeight: 24 },
});
