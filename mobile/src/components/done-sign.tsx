import { StyleSheet, View } from "react-native";
import { useT } from "../../../src/i18n";
import { useTheme } from "../theme";
import { MarkIcon } from "./mark-icon";
import { WholeWords } from "./text";

/** This mini lesson is done. */
export function DoneSign() {
  const t = useT();
  const { correct } = useTheme();

  return (
    <View style={styles.sign}>
      <MarkIcon color={correct} />
      <WholeWords inset={60} style={[styles.text, { color: correct }]}>
        {t("pages.tip.done")}
      </WholeWords>
    </View>
  );
}

const styles = StyleSheet.create({
  sign: { flexDirection: "row", alignItems: "center", gap: 8 },
  text: { flexShrink: 1, fontSize: 16, lineHeight: 24, fontWeight: "700" },
});
