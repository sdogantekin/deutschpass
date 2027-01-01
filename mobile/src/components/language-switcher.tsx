import { Pressable, StyleSheet, View } from "react-native";
import { setLanguage, useLanguage, useT } from "../../../src/i18n";
import { LANGUAGES } from "../../../src/i18n/language";
import { useTheme } from "../theme";
import { IN_ROW, ROW_SCALE } from "./rows";
import { WholeWords } from "./text";

const NAMES_SCALE = 1.8; // so that both names stay beside each other on a screen 320 wide

/** "hasNames": with the names of the languages, where there is room for them. */
export function LanguageSwitcher({ hasNames = false }: { hasNames?: boolean }) {
  const t = useT();
  const current = useLanguage();
  const { page, ink, muted, line } = useTheme();

  return (
    <View role="radiogroup" aria-label={t("languageSwitcher.label")} style={styles.group}>
      {LANGUAGES.map((language, index) => {
        const isCurrent = language === current;
        const short = language.toUpperCase();
        const name = t(`languageSwitcher.${language}`);
        return (
          <View key={language} style={styles.item}>
            {index > 0 && <View style={[styles.divider, { backgroundColor: line }]} />}
            <Pressable
              role="radio"
              aria-checked={isCurrent}
              // Both parts are the name: what voice control sees, and the word.
              aria-label={hasNames ? name : `${short}, ${name}`}
              accessibilityLanguage={language}
              onPress={() => setLanguage(language)}
              style={styles.button}
            >
              <WholeWords
                inset={IN_ROW}
                maxScale={hasNames ? NAMES_SCALE : ROW_SCALE}
                style={[
                  styles.text,
                  hasNames && styles.name,
                  isCurrent ? { backgroundColor: ink, color: page } : { color: muted },
                ]}
              >
                {hasNames ? name : short}
              </WholeWords>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { flexDirection: "row", flexWrap: "wrap", marginRight: -8 },
  item: { flexDirection: "row", alignItems: "center" },
  divider: { width: 1, height: 24 },
  button: {
    minWidth: 48,
    minHeight: 48,
    paddingVertical: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    overflow: "hidden", // else iOS does not round the background
    fontSize: 14,
    fontWeight: "700",
  },
  name: { fontSize: 16, lineHeight: 24 },
});
