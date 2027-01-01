import { Linking, Pressable, StyleSheet, View } from "react-native";
import { useT } from "../../src/i18n";
import { BAMF_URL, CATALOG_URL } from "../../src/lib/sources";
import { BoxHeading } from "../src/components/box-heading";
import { Screen } from "../src/components/screen";
import { WholeWords } from "../src/components/text";
import { firstTap } from "../src/first-tap";
import { ScrollProvider } from "../src/scroll";
import { useTheme } from "../src/theme";

export default function About() {
  const t = useT();

  return (
    <ScrollProvider>
      <Screen>
        <View style={styles.part}>
          <Paragraph>{t("pages.about.intro")}</Paragraph>
          <Paragraph>{t("pages.about.modules")}</Paragraph>
        </View>
        <View style={styles.part}>
          <BoxHeading>{t("pages.about.requirementsHeading")}</BoxHeading>
          <Paragraph>{t("pages.about.requirements")}</Paragraph>
          <WebLink url={BAMF_URL}>{t("pages.about.bamf")}</WebLink>
        </View>
        <View style={styles.part}>
          <BoxHeading>{t("pages.about.sourceHeading")}</BoxHeading>
          <Paragraph>{t("pages.about.source")}</Paragraph>
          <WebLink url={CATALOG_URL} language="de">
            {t("pages.about.sourceTitle")}
          </WebLink>
        </View>
        <View style={styles.part}>
          <BoxHeading>{t("pages.about.notesHeading")}</BoxHeading>
          <Paragraph>{t("disclaimers.independence")}</Paragraph>
          <Paragraph>{t("disclaimers.translations")}</Paragraph>
        </View>
      </Screen>
    </ScrollProvider>
  );
}

function Paragraph({ children }: { children: string }) {
  const { ink } = useTheme();

  return (
    <WholeWords inset={32} style={[styles.text, { color: ink }]}>
      {children}
    </WholeWords>
  );
}

/** Opens in the browser of the phone. */
function WebLink({
  url,
  language,
  children,
}: {
  url: string;
  language?: string;
  children: string;
}) {
  const { link } = useTheme();

  return (
    <Pressable
      role="link"
      aria-label={children}
      accessibilityLanguage={language}
      onPress={() => firstTap(() => void Linking.openURL(url).catch(() => {}))}
      style={({ pressed }) => [styles.link, pressed && styles.pressed]}
    >
      <WholeWords inset={32} style={[styles.text, styles.linkText, { color: link }]}>
        {children}
      </WholeWords>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  part: { gap: 12 },
  text: { fontSize: 16, lineHeight: 24 },
  link: { minHeight: 48, justifyContent: "center" },
  linkText: { textDecorationLine: "underline" },
  pressed: { opacity: 0.6 },
});
