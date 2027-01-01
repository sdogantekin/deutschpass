import { Pressable, StyleSheet } from "react-native";
import { useTheme } from "../theme";
import { Text } from "./text";

/** As wide as its box, so that buttons below each other have the same size. "safe": changes nothing. */
export function Button({
  kind = "normal",
  onPress,
  children,
}: {
  kind?: "normal" | "safe";
  onPress: () => void;
  children: string;
}) {
  const { link, muted, ink } = useTheme();
  const isSafe = kind === "safe";

  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { borderColor: isSafe ? muted : link },
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.text, { color: isSafe ? ink : link }]}>{children}</Text>
    </Pressable>
  );
}

/** A quiet button that looks like a link. */
export function TextButton({
  isBold = false,
  onPress,
  children,
}: {
  isBold?: boolean;
  onPress: () => void;
  children: string;
}) {
  const { link } = useTheme();

  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.textButton, pressed && styles.pressed]}
    >
      <Text style={[styles.linkText, isBold && styles.bold, { color: link }]}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 2,
    borderRadius: 12,
  },
  pressed: { opacity: 0.6 },
  text: { fontSize: 16, lineHeight: 24, fontWeight: "700", textAlign: "center" },
  textButton: { minHeight: 48, justifyContent: "center", alignSelf: "flex-start" },
  linkText: { fontSize: 16, lineHeight: 24, textDecorationLine: "underline" },
  bold: { fontWeight: "700" },
});
