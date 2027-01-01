import type { Ref } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { tint, useTheme } from "../theme";
import { WholeWords } from "./text";

const INSET = 112; // screen, box, and button

/**
 * As wide as its box, so that buttons below each other have the same size. "main": the
 * most important one on the screen. "safe": changes nothing. "no" and "yes": to rate a card.
 * "onDark": the main one in a dark box.
 */
export function Button({
  ref,
  kind = "normal",
  disabled = false,
  onPress,
  children,
}: {
  ref?: Ref<View>;
  kind?: "normal" | "main" | "safe" | "no" | "yes" | "onDark";
  disabled?: boolean;
  onPress?: () => void;
  children: string;
}) {
  const { link, muted, ink, page, line, wrong, correct, darkBox } = useTheme();
  const [border, text] = disabled
    ? [line, muted]
    : {
        normal: [link, link],
        main: [link, page],
        safe: [muted, ink],
        no: [wrong, wrong],
        yes: [correct, correct],
        onDark: [darkBox.link, darkBox.page],
      }[kind];

  return (
    <Pressable
      ref={ref}
      role="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { borderColor: border },
        (kind === "main" || kind === "onDark") && !disabled && { backgroundColor: border },
        (kind === "no" || kind === "yes") && { backgroundColor: tint(text) },
        pressed && styles.pressed,
      ]}
    >
      <WholeWords inset={INSET} style={[styles.text, { color: text }]}>
        {children}
      </WholeWords>
    </Pressable>
  );
}

/** A quiet button, only as wide as its text. "name": for screen readers, starts with it. */
export function SmallButton({
  ref,
  name,
  onPress,
  children,
}: {
  ref?: Ref<View>;
  name?: string;
  onPress: () => void;
  children: string;
}) {
  const { link } = useTheme();

  return (
    <Pressable
      ref={ref}
      role="button"
      aria-label={name}
      onPress={onPress}
      style={({ pressed }) => [styles.smallButton, pressed && styles.pressed]}
    >
      <View style={[styles.ground, { backgroundColor: tint(link) }]}>
        <WholeWords inset={INSET} style={[styles.text, { color: link }]}>
          {children}
        </WholeWords>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexGrow: 1, // beside a higher button
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 2,
    borderRadius: 12,
  },
  pressed: { opacity: 0.6 },
  text: { fontSize: 16, lineHeight: 24, fontWeight: "700", textAlign: "center" },
  // Higher than its ground, for the finger.
  smallButton: { minWidth: 48, minHeight: 48, justifyContent: "center", alignSelf: "flex-start" },
  ground: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12 },
});
