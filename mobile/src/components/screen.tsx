import { BottomTabBarHeightContext } from "expo-router/js-tabs";
import { useContext, type ReactNode } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScrollArea } from "../scroll";
import { useTheme } from "../theme";
import { StorageNotice } from "./storage-notice";

// Of the screen, at the normal text size.
const MIN_HEIGHT = 300;
const MIN_HEIGHT_WITH_TOP = 400;

/**
 * A screen with the header of the system. The bar with the main buttons stays at the
 * bottom, where the thumb reaches it. With very large text it would leave too little
 * room above, so there it scrolls too. The same goes for "top", below the header. Needs a
 * ScrollProvider around it.
 */
export function Screen({
  top,
  bar,
  children,
}: {
  top?: ReactNode;
  bar?: ReactNode;
  children?: ReactNode;
}) {
  const { page, line } = useTheme();
  const insets = useSafeAreaInsets();
  // In a tab, the names of the tabs are below the screen.
  const bottom = useContext(BottomTabBarHeightContext) === undefined ? insets.bottom : 0;
  const { height, fontScale } = useWindowDimensions();
  const isFixed = height / fontScale >= (top ? MIN_HEIGHT_WITH_TOP : MIN_HEIGHT);
  const isBarBelow = !!bar && isFixed;

  return (
    <>
      {isFixed && top && (
        <View style={[styles.top, { backgroundColor: page, borderColor: line }]}>{top}</View>
      )}
      <ScrollArea
        contentContainerStyle={[styles.content, { paddingBottom: 24 + (isBarBelow ? 0 : bottom) }]}
      >
        <StorageNotice />
        {!isFixed && top}
        {children}
        {!isBarBelow && bar}
      </ScrollArea>
      {isBarBelow && (
        <View
          style={[
            styles.bar,
            { paddingBottom: Math.max(bottom, 12), backgroundColor: page, borderColor: line },
          ]}
        >
          {bar}
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  content: { gap: 20, paddingHorizontal: 16, paddingTop: 16 },
  top: { paddingHorizontal: 16, borderBottomWidth: 1 },
  bar: { paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1 },
});
