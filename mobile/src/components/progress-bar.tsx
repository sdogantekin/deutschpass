import { StyleSheet, View } from "react-native";
import { useTheme } from "../theme";

/** Hidden from screen readers: the text next to it must say the same. */
export function ProgressBar({ value, max }: { value: number; max: number }) {
  const { muted, card, correct } = useTheme();

  return (
    <View aria-hidden style={[styles.bar, { backgroundColor: card, borderColor: muted }]}>
      <View
        style={[
          styles.value,
          { width: `${Math.min((value / max) * 100, 100)}%`, backgroundColor: correct },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 16, overflow: "hidden", borderWidth: 2, borderRadius: 8 },
  value: { height: "100%" },
});
