import { StyleSheet, View } from "react-native";
import { useTheme } from "../theme";

/** Hidden from screen readers: the text next to it must say the same. */
export function ProgressBar({
  value,
  max,
  isNeutral = false,
}: {
  value: number;
  max: number;
  isNeutral?: boolean; // where green would mean "right"
}) {
  const { muted, card, correct, ink } = useTheme();

  return (
    <View aria-hidden style={[styles.bar, { backgroundColor: card, borderColor: muted }]}>
      <View
        style={[
          styles.value,
          {
            width: `${Math.min((value / max) * 100, 100)}%`,
            backgroundColor: isNeutral ? ink : correct,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 16, overflow: "hidden", borderWidth: 2, borderRadius: 8 },
  value: { height: "100%" },
});
