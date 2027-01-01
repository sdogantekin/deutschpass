import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useT } from "../../../src/i18n";
import { useTheme } from "../theme";
import { LanguageSwitcher } from "./language-switcher";
import { Text } from "./text";

/** Above the four start screens. Its own, because the one of the system cannot grow with large text. */
export function AppHeader() {
  const t = useT();
  const { top } = useSafeAreaInsets();
  const { page, line, ink, red, gold } = useTheme();

  return (
    <View
      style={[styles.header, { paddingTop: top + 4, backgroundColor: page, borderColor: line }]}
    >
      <View style={styles.brand}>
        <View style={styles.dots}>
          {[ink, red, gold].map((color) => (
            <View key={color} style={[styles.dot, { backgroundColor: color }]} />
          ))}
        </View>
        <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.name, { color: ink }]}>
          {t("appName")}
        </Text>
      </View>
      <LanguageSwitcher />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 4,
    borderBottomWidth: 1,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 8, maxWidth: "100%" },
  dots: { flexDirection: "row", gap: 2 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  name: { flexShrink: 1, fontSize: 18, fontWeight: "700" },
});
