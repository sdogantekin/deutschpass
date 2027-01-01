import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "../theme";

/** What a part of the app has, and how much of it is done. */
export function FactBox({ name, fact }: { name: string; fact: string }) {
  const { card, line, ink } = useTheme();

  return (
    <View style={[styles.box, { backgroundColor: card, borderColor: line }]}>
      <Text
        dynamicTypeRamp="title3"
        android_hyphenationFrequency="full"
        style={[styles.name, { color: ink }]}
      >
        {name}
      </Text>
      <Text style={[styles.fact, { color: ink }]}>{fact}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 4, padding: 20, borderWidth: 2, borderRadius: 16 },
  name: { fontSize: 20, lineHeight: 28, fontWeight: "700" },
  fact: { fontSize: 16, lineHeight: 24 },
});
