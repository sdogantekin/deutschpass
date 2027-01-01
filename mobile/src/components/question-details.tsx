import { useRef, useState, type ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useChangeAndFocus } from "../scroll";
import { useTheme } from "../theme";
import { BoxInset, Text, WholeWords } from "./text";

const PADDING = 16;
const BORDER = 2;

/** A closed list item with the German question. Open, it shows its children. */
export function QuestionDetails({
  ref,
  name,
  text,
  children,
}: {
  ref?: (view: View | null) => void; // the part to tap
  name: string; // for example "Question 21"
  text: string;
  children: ReactNode;
}) {
  const { ink, card, page, line, muted } = useTheme();
  const [isOpen, setOpen] = useState(false);
  const changeAndFocus = useChangeAndFocus();
  const button = useRef<View>(null);

  return (
    <View style={[styles.item, { backgroundColor: card, borderColor: line }]}>
      <Pressable
        ref={(view) => {
          button.current = view;
          ref?.(view);
        }}
        role="button"
        aria-expanded={isOpen}
        onPress={() => setOpen(!isOpen)}
        style={({ pressed }) => [styles.header, pressed && styles.pressed]}
      >
        <View style={styles.name}>
          <WholeWords inset={80} style={[styles.text, styles.bold, { color: ink }]}>
            {name}
          </WholeWords>
          <Svg width={12} height={8} viewBox="0 0 12 8">
            <Path
              d={isOpen ? "m1 6.5 5-5 5 5" : "m1 1.5 5 5 5-5"}
              fill="none"
              stroke={muted}
              strokeWidth={2}
            />
          </Svg>
        </View>
      </Pressable>
      {/* Open, the whole question is right below. Not in the button, because it is German. */}
      {!isOpen && (
        <Text
          accessibilityLanguage="de"
          android_hyphenationFrequency="full"
          // This text disappears, so the focus moves to the name.
          onPress={() => changeAndFocus(() => setOpen(true), button, "stay")}
          style={[styles.text, styles.question, { color: ink }]}
        >
          {text}
        </Text>
      )}
      {isOpen && (
        <BoxInset value={2 * (PADDING + BORDER)}>
          <View style={[styles.content, { backgroundColor: page }]}>{children}</View>
        </BoxInset>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  item: { overflow: "hidden", borderWidth: BORDER, borderRadius: 12 },
  header: { minHeight: 48, justifyContent: "center", paddingHorizontal: 16 },
  name: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  text: { fontSize: 16, lineHeight: 24 },
  bold: { flexShrink: 1, fontWeight: "700" },
  question: { marginTop: -8, paddingHorizontal: 16, paddingBottom: 12 },
  pressed: { opacity: 0.6 },
  content: { gap: 16, padding: PADDING },
});
