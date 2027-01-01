import type { ReactNode } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import { useT } from "../../../src/i18n";
import { useTheme } from "../theme";

/** The first screen of a tab: heading, content, and the note that the app is independent. */
export function StartScreen({ heading, children }: { heading: string; children: ReactNode }) {
  const t = useT();
  const { ink, muted } = useTheme();

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text
        role="heading"
        // Large text grows less where it is already large, so that long words fit.
        dynamicTypeRamp="largeTitle"
        android_hyphenationFrequency="full"
        style={[styles.heading, { color: ink }]}
      >
        {heading}
      </Text>
      {children}
      <Text style={[styles.note, { color: muted }]}>{t("disclaimers.independence")}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, gap: 20, paddingHorizontal: 16, paddingVertical: 24 },
  heading: { fontSize: 28, lineHeight: 34, fontWeight: "700" },
  note: { marginTop: "auto", fontSize: 14, lineHeight: 20 },
});
