import { StyleSheet, View } from "react-native";
import { useT } from "../../../src/i18n";
import { useProgress } from "../../../src/progress";
import { useTheme } from "../theme";
import { Text } from "./text";

/** Says so if progress is not being saved (D21). */
export function StorageNotice() {
  const t = useT();
  const status = useProgress()?.status;
  const { card, link, ink } = useTheme();
  if (status !== "unsaved" && status !== "newer") return null;

  return (
    <View style={[styles.notice, { backgroundColor: card, borderColor: link }]}>
      <Text style={[styles.text, { color: ink }]}>{t(`app.storageNotice.${status}`)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: { padding: 16, borderWidth: 2, borderRadius: 16 },
  text: { fontSize: 16, lineHeight: 24 },
});
