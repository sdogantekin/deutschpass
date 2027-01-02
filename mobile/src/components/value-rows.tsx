import { StyleSheet, View } from "react-native";
import { useTheme } from "../theme";
import { CountUp } from "./count-up";
import { Text, WholeWords } from "./text";

type Row = {
  label: string;
  value: string | number;
  language?: string;
  countOf?: unknown; // a number of this result counts up, see CountUp
};

/** Names with their values. With large text, a value moves below its name. */
export function ValueRows({ rows }: { rows: Row[] }) {
  const { ink } = useTheme();

  return (
    <View style={styles.rows}>
      {rows.map(({ label, value, language, countOf }) => (
        // Read as one, except when the value is in another language.
        <View key={label} accessible={!language} style={styles.row}>
          <WholeWords inset={32} style={[styles.text, { color: ink }]}>
            {label}
          </WholeWords>
          <Text
            aria-label={String(value)}
            accessibilityLanguage={language}
            style={[styles.text, styles.value, { color: ink }]}
          >
            {countOf && typeof value === "number" ? <CountUp value={value} of={countOf} /> : value}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  rows: { gap: 8 },
  row: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: 16 },
  text: { fontSize: 16, lineHeight: 24 },
  value: { fontWeight: "700" },
});
