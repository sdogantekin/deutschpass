import type { ReactNode } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useT } from "../../../src/i18n";
import { firstTap } from "../first-tap";
import { useOpenInTab } from "../open";
import { tint, useTheme } from "../theme";
import { NameValue } from "./name-value";
import { ProgressBar } from "./progress-bar";
import { TabIcon } from "./tab-icon";
import { WholeWords } from "./text";

const IN_ROW = 100; // the edges of the screen and the box, and the arrow
const ICON = 52; // with its gap
const MIN_WIDTH = 160; // of the name beside the icon, at the normal text size

/**
 * One of the two sections on the home screen (D51). The first row opens its tab. For new
 * users it also says what the section offers, for others the parts of it follow.
 */
export function SectionBox({
  section,
  isIntro = false,
  children,
}: {
  section: "test" | "b1";
  isIntro?: boolean;
  children?: ReactNode;
}) {
  const t = useT();
  const { card, line, ink, red, gold, goldInk } = useTheme();
  const openInTab = useOpenInTab();
  const { width, fontScale } = useWindowDimensions();
  const isBeside = width - IN_ROW - ICON >= MIN_WIDTH * fontScale;
  const inset = isBeside ? IN_ROW + ICON : IN_ROW;

  return (
    <View style={[styles.box, { backgroundColor: card, borderColor: line }]}>
      <Row onPress={() => openInTab(`/${section}`)}>
        <View style={[styles.section, isBeside && styles.beside]}>
          <View
            style={[
              styles.icon,
              { backgroundColor: section === "test" ? tint(red) : tint(gold, 0.15) },
            ]}
          >
            <TabIcon name={section} color={section === "test" ? red : goldInk} />
          </View>
          <View style={isBeside && styles.texts}>
            <WholeWords inset={inset} style={[styles.name, { color: ink }]}>
              {t(`pages.${section}.heading`)}
            </WholeWords>
            {isIntro && (
              <WholeWords inset={inset} style={[styles.small, { color: ink }]}>
                {t(`pages.home.sections.${section}`)}
              </WholeWords>
            )}
          </View>
        </View>
      </Row>
      {children}
    </View>
  );
}

/** A part of a section with its own number, and a bar if there is a "max". */
export function SectionPart({
  name,
  text,
  value = 0,
  max,
  onPress,
}: {
  name: string;
  text: string;
  value?: number;
  max?: number;
  onPress: () => void;
}) {
  return (
    <Row hasLine onPress={onPress}>
      <NameValue name={name} value={text} inset={IN_ROW} />
      {max !== undefined && <ProgressBar value={value} max={max} />}
    </Row>
  );
}

function Row({
  hasLine = false,
  onPress,
  children,
}: {
  hasLine?: boolean; // above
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
      <Svg width={8} height={14} viewBox="0 0 8 14">
        <Path d="m1 1 6 6-6 6" fill="none" stroke={muted} strokeWidth={2} />
      </Svg>
    </Pressable>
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
  section: { gap: 8 },
  beside: { flexDirection: "row", alignItems: "center", gap: 12 },
  icon: { alignSelf: "flex-start", padding: 8, borderRadius: 12 },
  texts: { flex: 1 },
  name: { fontSize: 20, lineHeight: 28, fontWeight: "700" },
  small: { fontSize: 14, lineHeight: 20 },
});
