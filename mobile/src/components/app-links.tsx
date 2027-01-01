import { router } from "expo-router";
import { StyleSheet } from "react-native";
import { useLanguage, useT } from "../../../src/i18n";
import { endGoodMoment } from "../rating";
import { shareText } from "../share";
import { openStorePage, storePages } from "../store-page";
import { tint, useTheme } from "../theme";
import { IN_ROW, Row, RowBox, WithIcon } from "./rows";
import { LineIcon } from "./tab-icon";
import { WholeWords } from "./text";

const STAR = "m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z";
const SHARE = "M12 15V3.5M8 7l4-3.5L16 7M8 10.5H5V20.5h14v-10h-3";

const PAGES = [
  { href: "/about", name: "pages.about.heading" },
  { href: "/imprint", name: "app.imprint.heading" },
  { href: "/privacy", name: "app.privacy.heading" },
] as const;

/** At the end of "My progress": to rate and recommend the app, then the pages about it (D80). */
export function AppLinks() {
  const t = useT();
  const language = useLanguage();
  const { ink, red, gold, goldInk } = useTheme();
  const hasStore = storePages().length > 0;

  /** After this, the app does not ask for a rating on its own (D79). */
  const open = (action: () => Promise<void>) => () => {
    endGoodMoment();
    void action();
  };

  return (
    <>
      <RowBox>
        {hasStore && (
          <Row onPress={open(openStorePage)}>
            <WithIcon
              icon={<LineIcon path={STAR} color={goldInk} />}
              ground={tint(gold, 0.15)}
            >
              {(inset) => (
                <WholeWords inset={inset} style={[styles.text, styles.bold, { color: ink }]}>
                  {t("app.share.rate")}
                </WholeWords>
              )}
            </WithIcon>
          </Row>
        )}
        {/* No arrow: a sheet comes, not another screen. */}
        <Row
          hasLine={hasStore}
          hasArrow={false}
          onPress={open(() => shareText(t("app.share.appText"), language))}
        >
          <WithIcon icon={<LineIcon path={SHARE} color={red} />} ground={tint(red)}>
            {(inset) => (
              <WholeWords inset={inset} style={[styles.text, styles.bold, { color: ink }]}>
                {t("app.share.app")}
              </WholeWords>
            )}
          </WithIcon>
        </Row>
      </RowBox>
      <RowBox>
        {PAGES.map(({ href, name }, index) => (
          <Row key={href} hasLine={index > 0} onPress={() => router.navigate(href)}>
            <WholeWords inset={IN_ROW} style={[styles.text, { color: ink }]}>
              {t(name)}
            </WholeWords>
          </Row>
        ))}
      </RowBox>
    </>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 16, lineHeight: 24 },
  bold: { fontWeight: "700" },
});
