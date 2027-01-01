import type { BottomTabBarButtonProps } from "expo-router/js-tabs";
import { PlatformPressable } from "expo-router/react-navigation";
import { StyleSheet, View } from "react-native";
import { useTheme } from "../theme";

/** A line marks the current tab too, not only its color. */
export function TabButton({ children, ...props }: BottomTabBarButtonProps) {
  const { link } = useTheme();

  return (
    <PlatformPressable {...props}>
      {props["aria-selected"] && (
        <View testID="current-tab" style={[styles.line, { backgroundColor: link }]} />
      )}
      {children}
    </PlatformPressable>
  );
}

const styles = StyleSheet.create({
  line: { position: "absolute", top: 0, left: 12, right: 12, height: 3 },
});
