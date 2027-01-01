import { StyleSheet, View } from "react-native";
import { useTheme } from "../theme";

/** The circle of a radio button. */
export function RadioMark({ checked }: { checked: boolean }) {
  const { link, muted } = useTheme();

  return (
    <View style={[styles.circle, { borderColor: checked ? link : muted }]}>
      {checked && <View style={[styles.dot, { backgroundColor: link }]} />}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderRadius: 10,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
