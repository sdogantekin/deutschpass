import { StyleSheet, View } from "react-native";
import { useTheme } from "../theme";
import { Text, WholeWords } from "./text";

type Row = { label: string; value: string | number; language?: string };

/** Names with their values. With large text, a value moves below its name. */
export function ValueRows({ rows }: { rows: Row[] }) {
  const { ink } = useTheme();

  return (
    <View style={styles.rows}>
      {rows.map(({ label, value, language }) => (
        // Read as one, except when the value is in another language.
        <View key={label} accessible={!language} style={styles.row}>
          <WholeWords inset={32} style={[styles.text, { color: ink }]}>
            {label}
          </WholeWords>
          <Text
            accessibilityLanguage={language}
            style={[styles.text, styles.value, { color: ink }]}
          >
            {value}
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
