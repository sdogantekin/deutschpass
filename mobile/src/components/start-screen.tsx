import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useT } from "../../../src/i18n";
import { ScrollArea, ScrollProvider } from "../scroll";
import { useTheme } from "../theme";
import { StorageNotice } from "./storage-notice";
import { Text, WholeWords } from "./text";

/** The first screen of a tab: heading, content, and on one tab a note at the end (D80). */
export function StartScreen({
  heading,
  german,
  beside,
  withNotice = true,
  hasNote = false,
  children,
}: {
  heading?: string; // else it is in the content
  german?: string; // the German name, below the heading
  beside?: ReactNode; // a short part beside the heading
  withNotice?: boolean;
  hasNote?: boolean; // that the app is independent
  children: ReactNode;
}) {
  const t = useT();
  const { ink, muted } = useTheme();
  const { top } = useSafeAreaInsets();

  return (
    <ScrollProvider>
      {/* The content never scrolls below the clock of the phone. */}
      <ScrollArea style={{ marginTop: top }} contentContainerStyle={styles.content}>
        {withNotice && <StorageNotice />}
        {heading && (
          <View style={[styles.headings, !!beside && styles.row]}>
            <Text
              role="heading"
              // Large text grows less where it is already large, so that long words fit.
              dynamicTypeRamp="largeTitle"
              android_hyphenationFrequency="full"
              style={[styles.heading, { color: ink }]}
            >
              {heading}
            </Text>
            {german && (
              <WholeWords
                inset={32}
                accessibilityLanguage="de"
                style={[styles.german, { color: muted }]}
              >
                {german}
              </WholeWords>
            )}
            {beside}
          </View>
        )}
        {children}
        {hasNote && (
          <Text style={[styles.note, { color: muted }]}>{t("disclaimers.independence")}</Text>
        )}
      </ScrollArea>
    </ScrollProvider>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, gap: 20, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 24 },
  headings: { gap: 4 },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: 16,
  },
  heading: { flexShrink: 1, fontSize: 28, lineHeight: 34, fontWeight: "700" },
  german: { fontSize: 16, lineHeight: 24 },
  note: { marginTop: "auto", fontSize: 14, lineHeight: 20 },
});
