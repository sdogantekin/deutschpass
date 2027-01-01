import { Pressable, StyleSheet, View } from "react-native";
import { toggleBookmark } from "../../../src/citizenship/actions";
import { useT } from "../../../src/i18n";
import { useProgress } from "../../../src/progress";
import { useTheme } from "../theme";
import { MarkIcon } from "./mark-icon";
import { WholeWords } from "./text";

export function BookmarkToggle({ questionId }: { questionId: string }) {
  const t = useT();
  const { ink, muted, link, page } = useTheme();
  const isChecked = !!useProgress()?.progress.bookmarks.includes(questionId);

  return (
    <Pressable
      role="checkbox"
      aria-checked={isChecked}
      onPress={() => toggleBookmark(questionId)}
      style={styles.toggle}
    >
      <View
        style={[
          styles.box,
          isChecked ? { backgroundColor: link, borderColor: link } : { borderColor: muted },
        ]}
      >
        {isChecked && <MarkIcon color={page} size={16} />}
      </View>
      <WholeWords inset={68} style={[styles.label, { color: ink }]}>
        {t("question.bookmark")}
      </WholeWords>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  toggle: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: 12 },
  box: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderRadius: 4,
  },
  label: { flex: 1, fontSize: 16, lineHeight: 24, fontWeight: "700" },
});
