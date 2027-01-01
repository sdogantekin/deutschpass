import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "../theme";

/** The "inset" of a text in a box. */
export const IN_BOX = 76;

export function Box({ children }: { children: ReactNode }) {
  const { card, line } = useTheme();

  return (
    <View style={[styles.box, { backgroundColor: card, borderColor: line }]}>{children}</View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 4, padding: 20, borderWidth: 2, borderRadius: 16 },
});
