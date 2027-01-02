import { StyleSheet, View } from "react-native";
import { useT } from "../../../src/i18n";
import { useTheme } from "../theme";
import { WholeWords } from "./text";

/** The name of the mini lesson to do next. */
export function NextLesson({
  title,
  isFirst = false,
  inset,
}: {
  title: string;
  isFirst?: boolean; // no lesson is done
  inset: number;
}) {
  const t = useT();
  const { ink, link } = useTheme();

  return (
    <View style={styles.next}>
      <WholeWords inset={inset} style={[styles.label, { color: link }]}>
        {t(isFirst ? "pages.tips.first" : "pages.tips.next")}
      </WholeWords>
      <WholeWords inset={inset} role="heading" style={[styles.title, { color: ink }]}>
        {title}
      </WholeWords>
    </View>
  );
}

const styles = StyleSheet.create({
  next: { gap: 4, marginTop: 12 },
  label: { fontSize: 14, lineHeight: 20, fontWeight: "700" },
  title: { fontSize: 18, lineHeight: 26, fontWeight: "700" },
});
