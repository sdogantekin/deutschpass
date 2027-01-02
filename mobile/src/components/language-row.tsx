import { StyleSheet, View } from "react-native";
import { useT } from "../../../src/i18n";
import { useTheme } from "../theme";
import { LanguageSwitcher } from "./language-switcher";
import { RowText } from "./rows";

/** The language of the app. With large text, the choice moves below the name. */
export function LanguageRow() {
  const t = useT();
  const { line } = useTheme();

  return (
    <View style={[styles.row, { borderColor: line }]}>
      <View style={styles.name}>
        <RowText>{t("languageSwitcher.label")}</RowText>
      </View>
      <LanguageSwitcher hasNames />
    </View>
  );
}

const styles = StyleSheet.create({
  // As high as the other rows, because the choice is 48 high.
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: 16,
    paddingHorizontal: 20,
    borderTopWidth: 2,
  },
  name: { paddingVertical: 12 },
});
