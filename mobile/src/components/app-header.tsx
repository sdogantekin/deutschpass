import { StyleSheet, View } from "react-native";
import { useT } from "../../../src/i18n";
import { useTheme } from "../theme";
import { LanguageSwitcher } from "./language-switcher";
import { Text } from "./text";

/**
 * At the top of the home screen: the name of the app. For new users also the language, because
 * the one of the phone is not always one they can read. Later it is in "My progress".
 */
export function AppHeader({ hasLanguage }: { hasLanguage: boolean }) {
  const t = useT();
  const { ink, red, gold } = useTheme();

  return (
    <View style={styles.header}>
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
      {hasLanguage && <LanguageSwitcher />}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 8, maxWidth: "100%" },
  dots: { flexDirection: "row", gap: 2 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  name: { flexShrink: 1, fontSize: 18, fontWeight: "700" },
});
