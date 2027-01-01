import { Children, type ReactNode } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";

const MIN_WIDTH = 215; // at the normal text size, so that no word is broken

/** Parts of the same size beside each other, or with large text below each other. */
export function SideBySide({ children }: { children: ReactNode }) {
  const { width, fontScale } = useWindowDimensions();
  const isRow = width / fontScale >= MIN_WIDTH;

  return (
    <View style={[styles.parts, isRow && styles.row]}>
      {Children.map(
        children,
        (child) => child && <View style={isRow && styles.part}>{child}</View>,
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  parts: { gap: 12 },
  row: { flexDirection: "row" },
  part: { flex: 1, justifyContent: "center" },
});
