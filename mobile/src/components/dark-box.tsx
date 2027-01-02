import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "../theme";

/** For the most important thing on a screen. What is in it uses the colors of "darkBox". */
export function DarkBox({ children }: { children: ReactNode }) {
  const { darkBox } = useTheme();

  return (
    <View style={[styles.box, { backgroundColor: darkBox.page, borderColor: darkBox.edge }]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { padding: 19, borderWidth: 1, borderRadius: 16 },
});
