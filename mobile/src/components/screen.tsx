import type { ReactNode } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScrollArea } from "../scroll";
import { useTheme } from "../theme";
import { StorageNotice } from "./storage-notice";

const MIN_HEIGHT = 300; // at the normal text size

/**
 * A screen with the header of the system. The bar with the main buttons stays at the
 * bottom, where the thumb reaches it. With very large text it would leave too little
 * room above, so there it scrolls too. Needs a ScrollProvider around it.
 */
export function Screen({ bar, children }: { bar?: ReactNode; children?: ReactNode }) {
  const { page, line } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const { height, fontScale } = useWindowDimensions();
  const isFixed = height / fontScale >= MIN_HEIGHT;
  const isBarBelow = !!bar && isFixed;

  return (
    <>
      <ScrollArea
        contentContainerStyle={[styles.content, { paddingBottom: 24 + (isBarBelow ? 0 : bottom) }]}
      >
        <StorageNotice />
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
  bar: { paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1 },
});
