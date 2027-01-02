import type { ReactNode } from "react";
import { StyleSheet } from "react-native";
import { useT } from "../../../src/i18n";
import { useOpenInTab } from "../open";
import { tint, useTheme } from "../theme";
import { NameValue } from "./name-value";
import { ProgressBar } from "./progress-bar";
import { IN_ROW, Row, RowBox, ROW_SCALE, WithIcon } from "./rows";
import { TabIcon } from "./tab-icon";
import { WholeWords } from "./text";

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
  const { ink, red, gold, goldInk } = useTheme();
  const openInTab = useOpenInTab();

  return (
    <RowBox>
      <Row onPress={() => openInTab(`/${section}`)}>
        <WithIcon
          icon={<TabIcon name={section} color={section === "test" ? red : goldInk} />}
          ground={section === "test" ? tint(red) : tint(gold, 0.15)}
        >
          {(inset) => (
            <>
              <WholeWords inset={inset} style={[styles.name, { color: ink }]}>
                {t(`pages.${section}.heading`)}
              </WholeWords>
              {isIntro && (
                <WholeWords inset={inset} style={[styles.small, { color: ink }]}>
                  {t(`pages.home.sections.${section}`)}
                </WholeWords>
              )}
            </>
          )}
        </WithIcon>
      </Row>
      {children}
    </RowBox>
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
      <NameValue name={name} value={text} inset={IN_ROW} maxScale={ROW_SCALE} />
      {max !== undefined && <ProgressBar value={value} max={max} />}
    </Row>
  );
}

const styles = StyleSheet.create({
  name: { fontSize: 20, lineHeight: 28, fontWeight: "700" },
  small: { fontSize: 14, lineHeight: 20 },
});
