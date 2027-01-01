import { StyleSheet, View } from "react-native";
import { useTheme } from "../theme";
import { ProgressBar } from "./progress-bar";
import { Text } from "./text";

/** How far a session is: a bar and two numbers. "name": for screen readers. */
export function SessionProgress({
  name,
  value,
  text,
  max,
  isNeutral,
}: {
  name: string;
  value: number;
  text: string; // for example "2 / 10"
  max: number;
  isNeutral?: boolean; // see ProgressBar
}) {
  const { ink } = useTheme();

  return (
    <View accessible aria-label={name} style={styles.progress}>
      <View style={styles.bar}>
        <ProgressBar value={value} max={max} isNeutral={isNeutral} />
      </View>
      <Text style={[styles.text, { color: ink }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  progress: { flexDirection: "row", alignItems: "center", gap: 12 },
  bar: { flex: 1 },
  text: { fontSize: 16, lineHeight: 24, fontWeight: "700", fontVariant: ["tabular-nums"] },
});
