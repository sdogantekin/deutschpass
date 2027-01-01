import { BottomTabBarHeightContext } from "expo-router/js-tabs";
import { useContext, type ReactNode } from "react";
import { Platform, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScrollArea } from "../scroll";
import { useTheme } from "../theme";
import { StorageNotice } from "./storage-notice";

const BAR_ROOM = 12; // above and below the buttons

/**
 * The home indicator of an iPhone is a thin line, so its inset is room enough. On Android the
 * buttons of the system fill the whole inset, and a gesture bar most of it.
 */
const roomBelow = (inset: number) =>
  Platform.OS === "ios" ? Math.max(inset, BAR_ROOM) : inset + BAR_ROOM;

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
  fills = false,
  children,
}: {
  top?: ReactNode;
  bar?: ReactNode;
  fills?: boolean; // a part with "flexGrow" takes the free room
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
        contentContainerStyle={[
          styles.content,
          fills && styles.fills,
          { paddingBottom: 24 + (isBarBelow ? 0 : bottom) },
        ]}
      >
        <StorageNotice />
        {!isFixed && top}
        {children}
        {/* In a part of its own, so that a button keeps its height. */}
        {!isBarBelow && bar && <View>{bar}</View>}
      </ScrollArea>
      {isBarBelow && (
        <View
          testID="bar"
          style={[
            styles.bar,
            { paddingBottom: roomBelow(bottom), backgroundColor: page, borderColor: line },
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
  fills: { flexGrow: 1 },
  top: { paddingHorizontal: 16, borderBottomWidth: 1 },
  bar: { paddingHorizontal: 16, paddingTop: BAR_ROOM, borderTopWidth: 1 },
});
