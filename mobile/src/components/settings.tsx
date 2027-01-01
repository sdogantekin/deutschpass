import { StyleSheet, View } from "react-native";
import { useT } from "../../../src/i18n";
import { BackupRows } from "./backup-rows";
import { BoxHeading } from "./box-heading";
import { LanguageRow } from "./language-row";
import { ReminderRow } from "./reminder-row";
import { RowBox } from "./rows";

/** In "My progress": the reminder, the language, and the backup. */
export function Settings() {
  const t = useT();

  return (
    <View style={styles.settings}>
      <BoxHeading>{t("app.settings")}</BoxHeading>
      <RowBox>
        <ReminderRow />
        <LanguageRow />
        <BackupRows />
      </RowBox>
    </View>
  );
}

const styles = StyleSheet.create({
  settings: { gap: 12 },
});
