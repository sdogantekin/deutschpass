import { router } from "expo-router";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useT } from "../../../src/i18n";
import { firstTap } from "../first-tap";
import { ScrollArea, ScrollProvider } from "../scroll";
import { useTheme } from "../theme";
import { AppLinks } from "./app-links";
import { TextButton } from "./button";
import { StorageNotice } from "./storage-notice";
import { Text, WholeWords } from "./text";

// As in the footer of the site.
const PAGES = [
  { href: "/about", name: "pages.about.heading" },
  { href: "/imprint", name: "app.imprint.heading" },
  { href: "/privacy", name: "app.privacy.heading" },
] as const;

/** The first screen of a tab: heading, content, and on some tabs a footer (D78). */
export function StartScreen({
  heading,
  german,
  beside,
  withNotice = true,
  footer,
  children,
}: {
  heading?: string; // else it is in the content
  german?: string; // the German name, below the heading
  beside?: ReactNode; // a short part beside the heading
  withNotice?: boolean;
  footer?: "note" | "note and links"; // the note that the app is independent
  children: ReactNode;
}) {
  const t = useT();
  const { ink, muted } = useTheme();

  return (
    <ScrollProvider>
      <ScrollArea contentContainerStyle={styles.content}>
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
        {footer && (
          <View style={styles.footer}>
            <Text style={[styles.note, { color: muted }]}>{t("disclaimers.independence")}</Text>
            {footer === "note and links" && (
              <>
                <AppLinks />
                <View style={styles.pages}>
                  {PAGES.map(({ href, name }) => (
                    <TextButton key={href} onPress={() => firstTap(() => router.navigate(href))}>
                      {t(name)}
                    </TextButton>
                  ))}
                </View>
              </>
            )}
          </View>
        )}
      </ScrollArea>
    </ScrollProvider>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, gap: 20, paddingHorizontal: 16, paddingVertical: 24 },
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
  footer: { marginTop: "auto" },
  pages: { flexDirection: "row", flexWrap: "wrap", columnGap: 24, marginBottom: -12 },
  note: { fontSize: 14, lineHeight: 20 },
});
