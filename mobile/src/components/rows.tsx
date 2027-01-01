import type { ReactNode } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { firstTap } from "../first-tap";
import { useTheme } from "../theme";
import { WholeWords } from "./text";

export const IN_ROW = 100; // the edges of the screen and the box, and the arrow
const ICON = 52; // with its gap
const MAX_SCALE = 2; // so that plain rows below each other have the same text size
const MIN_WIDTH = 160; // of the text beside the icon, at the normal text size

/** A box with rows over its whole width. */
export function RowBox({ children }: { children: ReactNode }) {
  const { card, line } = useTheme();

  return (
    <View style={[styles.box, { backgroundColor: card, borderColor: line }]}>{children}</View>
  );
}

/** The arrow says that another screen comes. */
export function Row({
  hasLine = false,
  hasArrow = true,
  onPress,
  children,
}: {
  hasLine?: boolean; // above
  hasArrow?: boolean;
  onPress: () => void;
  children: ReactNode;
}) {
  const { line, muted } = useTheme();

  return (
    <Pressable
      role="button"
      onPress={() => firstTap(onPress)}
      style={({ pressed }) => [
        styles.row,
        hasLine && { borderTopWidth: 2, borderColor: line },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.content}>{children}</View>
      {hasArrow && (
        <Svg width={8} height={14} viewBox="0 0 8 14">
          <Path d="m1 1 6 6-6 6" fill="none" stroke={muted} strokeWidth={2} />
        </Svg>
      )}
    </Pressable>
  );
}

/** A row with only a text. */
export function PlainRow({
  children,
  ...props
}: {
  hasLine?: boolean;
  hasArrow?: boolean;
  onPress: () => void;
  children: string;
}) {
  const { ink } = useTheme();

  return (
    <Row {...props}>
      <WholeWords inset={IN_ROW} maxScale={MAX_SCALE} style={[styles.text, { color: ink }]}>
        {children}
      </WholeWords>
    </Row>
  );
}

/** An icon on its ground, and the text beside it, or below it if the text is large. */
export function WithIcon({
  icon,
  ground,
  children,
}: {
  icon: ReactNode;
  ground: string;
  children: (inset: number) => ReactNode;
}) {
  const { width, fontScale } = useWindowDimensions();
  const isBeside = width - IN_ROW - ICON >= MIN_WIDTH * fontScale;

  return (
    <View style={[styles.withIcon, isBeside && styles.beside]}>
      <View style={[styles.icon, { backgroundColor: ground }]}>{icon}</View>
      <View style={isBeside && styles.texts}>{children(isBeside ? IN_ROW + ICON : IN_ROW)}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 2, borderRadius: 16 },
  row: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  content: { flex: 1, gap: 4 },
  pressed: { opacity: 0.6 },
  text: { fontSize: 16, lineHeight: 24 },
  withIcon: { gap: 8 },
  beside: { flexDirection: "row", alignItems: "center", gap: 12 },
  icon: { alignSelf: "flex-start", padding: 8, borderRadius: 12 },
  texts: { flex: 1 },
});
