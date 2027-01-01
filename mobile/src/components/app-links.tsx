import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { AccessibilityInfo, StyleSheet, View } from "react-native";
import { useLanguage, useT } from "../../../src/i18n";
import { contactAddress, openFeedback } from "../feedback";
import { endGoodMoment } from "../rating";
import { useScroll } from "../scroll";
import { shareText } from "../share";
import { openStorePage, storePages } from "../store-page";
import { tint, useTheme } from "../theme";
import { CopyButton } from "./copy-button";
import { IN_ROW, PlainRow, Row, RowBox, WithIcon } from "./rows";
import { LineIcon } from "./tab-icon";
import { WholeWords } from "./text";

const STAR = "m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z";
const SHARE = "M12 15V3.5M8 7l4-3.5L16 7M8 10.5H5V20.5h14v-10h-3";
const BUBBLE = "M4 4.5h16V16h-8l-4.5 4V16H4zM8 8.5h8M8 12h5";

const PAGES = [
  { href: "/about", name: "pages.about.heading" },
  { href: "/imprint", name: "app.imprint.heading" },
  { href: "/privacy", name: "app.privacy.heading" },
] as const;

/** At the end of "My progress": to rate and recommend the app and to write to us, then its pages. */
export function AppLinks() {
  const t = useT();
  const language = useLanguage();
  const { red, gold, goldInk, correct } = useTheme();
  const hasStore = storePages().length > 0;
  const [hasNoMail, setHasNoMail] = useState(false);

  useFocusEffect(useCallback(() => () => setHasNoMail(false), []));

  /** After this, the app does not ask for a rating on its own (D79). */
  const open = (action: () => Promise<void>) => () => {
    endGoodMoment();
    void action();
  };

  return (
    <>
      <RowBox>
        {hasStore && (
          <IconRow icon={STAR} color={goldInk} ground={tint(gold, 0.15)} onPress={open(openStorePage)}>
            {t("app.share.rate")}
          </IconRow>
        )}
        {/* No arrow: a sheet comes, not another screen. */}
        <IconRow
          icon={SHARE}
          color={red}
          ground={tint(red)}
          hasLine={hasStore}
          hasArrow={false}
          onPress={open(() => shareText(t("app.share.appText"), language))}
        >
          {t("app.share.app")}
        </IconRow>
        <IconRow
          icon={BUBBLE}
          color={correct}
          ground={tint(correct)}
          hasLine
          onPress={open(async () => setHasNoMail(!(await openFeedback(t))))}
        >
          {t("app.feedback.send")}
        </IconRow>
        {hasNoMail && <NoMail />}
      </RowBox>
      <RowBox>
        {PAGES.map(({ href, name }, index) => (
          <PlainRow key={href} hasLine={index > 0} onPress={() => router.navigate(href)}>
            {t(name)}
          </PlainRow>
        ))}
      </RowBox>
    </>
  );
}

function IconRow({
  icon,
  color,
  ground,
  children,
  ...props
}: {
  icon: string;
  color: string;
  ground: string;
  hasLine?: boolean;
  hasArrow?: boolean;
  onPress: () => void;
  children: string;
}) {
  const { ink } = useTheme();

  return (
    <Row {...props}>
      <WithIcon icon={<LineIcon path={icon} color={color} />} ground={ground}>
        {(inset) => (
          <WholeWords inset={inset} style={[styles.text, styles.bold, { color: ink }]}>
            {children}
          </WholeWords>
        )}
      </WithIcon>
    </Row>
  );
}

/** The address to copy, for a phone without an app for emails. */
function NoMail() {
  const t = useT();
  const { ink } = useTheme();
  const scroll = useScroll();
  const part = useRef<View>(null);
  const address = contactAddress(t);

  // Once, when it appears.
  const show = useEffectEvent(() => {
    scroll.show(part.current);
    AccessibilityInfo.announceForAccessibilityWithOptions(`${t("app.feedback.noApp")} ${address}`, {
      queue: true,
    });
  });
  useEffect(() => show(), []);

  return (
    <View ref={part} style={styles.noMail}>
      <View style={styles.texts}>
        <WholeWords inset={IN_ROW} style={[styles.text, { color: ink }]}>
          {t("app.feedback.noApp")}
        </WholeWords>
        <WholeWords inset={IN_ROW} isLarge style={[styles.text, styles.bold, { color: ink }]}>
          {address}
        </WholeWords>
      </View>
      <CopyButton text={address} />
    </View>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 16, lineHeight: 24 },
  bold: { fontWeight: "700" },
  // Two lines: with the button beside it, the address would break.
  noMail: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 20, paddingBottom: 12 },
  texts: { flexBasis: "100%", gap: 4 },
});
