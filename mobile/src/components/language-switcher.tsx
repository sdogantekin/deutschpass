import { Pressable, StyleSheet, View } from "react-native";
import { setLanguage, useLanguage, useT } from "../../../src/i18n";
import { LANGUAGES } from "../../../src/i18n/language";
import { useTheme } from "../theme";
import { Text } from "./text";

export function LanguageSwitcher() {
  const t = useT();
  const current = useLanguage();
  const { page, ink, muted, line } = useTheme();

  return (
    <View role="radiogroup" aria-label={t("languageSwitcher.label")} style={styles.group}>
      {LANGUAGES.map((language, index) => {
        const isCurrent = language === current;
        const short = language.toUpperCase();
        return (
          <View key={language} style={styles.item}>
            {index > 0 && <View style={[styles.divider, { backgroundColor: line }]} />}
            <Pressable
              role="radio"
              aria-checked={isCurrent}
              // Both parts are the name: what voice control sees, and the word.
              aria-label={`${short}, ${t(`languageSwitcher.${language}`)}`}
              accessibilityLanguage={language}
              onPress={() => setLanguage(language)}
              style={styles.button}
            >
              <Text
                style={[
                  styles.text,
                  isCurrent ? { backgroundColor: ink, color: page } : { color: muted },
                ]}
              >
                {short}
              </Text>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { flexDirection: "row", marginRight: -8 },
  item: { flexDirection: "row", alignItems: "center" },
  divider: { width: 1, height: 24 },
  button: { minWidth: 48, minHeight: 48, alignItems: "center", justifyContent: "center" },
  text: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    overflow: "hidden", // else iOS does not round the background
    fontSize: 14,
    fontWeight: "700",
  },
});
