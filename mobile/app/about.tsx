import { StyleSheet, View } from "react-native";
import { useT } from "../../src/i18n";
import { BAMF_URL, CATALOG_URL } from "../../src/lib/sources";
import { BoxHeading } from "../src/components/box-heading";
import { Paragraph } from "../src/components/paragraph";
import { Screen } from "../src/components/screen";
import { WebLink } from "../src/components/web-link";
import { ScrollProvider } from "../src/scroll";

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

const styles = StyleSheet.create({
  part: { gap: 12 },
});
