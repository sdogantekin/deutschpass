import { StyleSheet, View } from "react-native";
import { useTheme } from "../theme";
import { WholeWords } from "./text";

/**
 * A name and its number. With large text, the number moves below the name. Outside of a
 * button it needs a "View accessible" around it, to be read as one. In a button that would
 * take the name away from the button on Android.
 */
export function NameValue({ name, value, inset }: { name: string; value: string; inset: number }) {
  const { ink } = useTheme();

  return (
    <View style={styles.row}>
      <WholeWords inset={inset} style={[styles.text, styles.name, { color: ink }]}>
        {name}
      </WholeWords>
      <WholeWords inset={inset} style={[styles.text, { color: ink }]}>
        {value}
      </WholeWords>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: 16 },
  text: { fontSize: 16, lineHeight: 24 },
  name: { fontWeight: "700" },
});
