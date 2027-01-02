import { Pressable, StyleSheet, View } from "react-native";
import { laterTap } from "../first-tap";
import { useTheme } from "../theme";
import { MarkIcon } from "./mark-icon";
import { WholeWords } from "./text";

/** A checkbox with a large label below a question. */
export function CheckBox({
  label,
  checked,
  onPress,
}: {
  label: string;
  checked: boolean;
  onPress: () => void;
}) {
  const { ink, muted, link, page } = useTheme();

  return (
    <Pressable
      role="checkbox"
      aria-checked={checked}
      onPress={() => laterTap(onPress)}
      style={styles.toggle}
    >
      <View
        style={[
          styles.box,
          checked ? { backgroundColor: link, borderColor: link } : { borderColor: muted },
        ]}
      >
        {checked && <MarkIcon color={page} size={16} />}
      </View>
      <WholeWords inset={68} style={[styles.label, { color: ink }]}>
        {label}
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
  label: { flexShrink: 1, fontSize: 16, lineHeight: 24, fontWeight: "700" },
});
