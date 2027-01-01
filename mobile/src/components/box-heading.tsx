import { StyleSheet } from "react-native";
import { useTheme } from "../theme";
import { Text } from "./text";

/** The name of a box, or the question of a dialog. */
export function BoxHeading({ children }: { children: string }) {
  const { ink } = useTheme();

  return (
    <Text
      role="heading"
      dynamicTypeRamp="title3"
      android_hyphenationFrequency="full"
      style={[styles.heading, { color: ink }]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 20, lineHeight: 28, fontWeight: "700" },
});
