import { StyleSheet, View } from "react-native";
import { useT } from "../../../src/i18n";
import { firstTap } from "../first-tap";
import { openTexts } from "../open";
import { useTheme } from "../theme";
import { Box, IN_BOX } from "./box";
import { BoxHeading } from "./box-heading";
import { Button } from "./button";
import { WholeWords } from "./text";

/** The texts to read and to listen to, on the page German B1. */
export function TextsBox() {
  const t = useT();
  const { ink } = useTheme();

  return (
    <Box>
      <BoxHeading inset={IN_BOX}>{t("pages.texts.heading")}</BoxHeading>
      <WholeWords inset={IN_BOX} style={[styles.text, { color: ink }]}>
        {t("pages.texts.subtitle")}
      </WholeWords>
      <View style={styles.button}>
        <Button onPress={() => firstTap(openTexts)}>{t("pages.texts.toList")}</Button>
      </View>
    </Box>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 16, lineHeight: 24 },
  button: { marginTop: 12 },
});
