import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { ScrollView, StyleSheet, type View } from "react-native";
import { useT } from "../../../src/i18n";
import { useTheme } from "../theme";
import { StorageNotice } from "./storage-notice";
import { Text } from "./text";

const ROOM = 16; // around a part that scrolls into view

type Scroll = { toTop: () => void; show: (part: View | null) => void };
const ScrollContext = createContext<Scroll>({ toTop() {}, show() {} });

/** Scrolls the screen around this component: to the top, or just far enough to show a part. */
export const useScroll = () => useContext(ScrollContext);

/** The first screen of a tab: heading, content, and the note that the app is independent. */
export function StartScreen({
  heading,
  withNotice = true,
  children,
}: {
  heading: string;
  withNotice?: boolean;
  children: ReactNode;
}) {
  const t = useT();
  const { ink, muted } = useTheme();
  const screen = useRef<ScrollView>(null);
  const content = useRef<View>(null!); // the type of "innerViewRef" has no null
  const top = useRef(0);
  const height = useRef(0);
  const [scroll] = useState<Scroll>(() => ({
    toTop: () => screen.current?.scrollTo({ y: 0 }),
    show: (part) => {
      if (!part) return;
      part.measureLayout(content.current, (_x, partTop, _width, partHeight) => {
        const end = partTop + partHeight + ROOM;
        if (end > top.current + height.current) {
          screen.current?.scrollTo({ y: end - height.current });
        } else if (partTop < top.current) {
          screen.current?.scrollTo({ y: partTop - ROOM });
        }
      });
    },
  }));

  return (
    <ScrollView
      ref={screen}
      innerViewRef={content}
      onLayout={(event) => (height.current = event.nativeEvent.layout.height)}
      onScroll={(event) => (top.current = event.nativeEvent.contentOffset.y)}
      contentContainerStyle={styles.content}
    >
      {withNotice && <StorageNotice />}
      <Text
        role="heading"
        // Large text grows less where it is already large, so that long words fit.
        dynamicTypeRamp="largeTitle"
        android_hyphenationFrequency="full"
        style={[styles.heading, { color: ink }]}
      >
        {heading}
      </Text>
      <ScrollContext value={scroll}>{children}</ScrollContext>
      <Text style={[styles.note, { color: muted }]}>{t("disclaimers.independence")}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, gap: 20, paddingHorizontal: 16, paddingVertical: 24 },
  heading: { fontSize: 28, lineHeight: 34, fontWeight: "700" },
  note: { marginTop: "auto", fontSize: 14, lineHeight: 20 },
});
