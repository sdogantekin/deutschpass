import { StyleSheet, View } from "react-native";
import { useLanguage, useT } from "../../../src/i18n";
import { firstTap } from "../first-tap";
import { endGoodMoment } from "../rating";
import { shareText } from "../share";
import { openStorePage, storePages } from "../store-page";
import { TextButton } from "./button";

/** To rate the app and to recommend it (D79). */
export function AppLinks() {
  const t = useT();
  const language = useLanguage();

  /** So that the rating window does not open over what the user opens here. */
  const open = (action: () => Promise<void>) => () =>
    firstTap(() => {
      endGoodMoment();
      void action();
    });

  return (
    <View style={styles.links}>
      {storePages().length > 0 && (
        <TextButton onPress={open(openStorePage)}>{t("app.share.rate")}</TextButton>
      )}
      <TextButton onPress={open(() => shareText(t("app.share.appText"), language))}>
        {t("app.share.app")}
      </TextButton>
    </View>
  );
}

const styles = StyleSheet.create({
  links: { flexDirection: "row", flexWrap: "wrap", columnGap: 24 },
});
