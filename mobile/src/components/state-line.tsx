import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { chooseState } from "../../../src/citizenship/actions";
import { STATE_CODES } from "../../../src/citizenship/question";
import { useLanguage, useT } from "../../../src/i18n";
import { useProgress } from "../../../src/progress";
import { firstTap } from "../first-tap";
import { useTheme } from "../theme";
import { SmallButton } from "./button";
import { ChoiceSheet } from "./choice-sheet";
import { Text, WholeWords } from "./text";

/** The chosen state in one line, or the choice if there is none. Both open the list. */
export function StateLine() {
  const t = useT();
  const language = useLanguage();
  const { ink, muted, card } = useTheme();
  const state = useProgress()?.progress.state ?? null;
  const [isOpen, setOpen] = useState(false);
  const open = () => firstTap(() => setOpen(true));
  // The Turkish texts use the German names.
  const nameLanguage = language === "tr" ? "de" : undefined;
  const label = t("stateChoice.label");

  return (
    <>
      {state ? (
        <View style={styles.line}>
          <Text style={[styles.text, { color: ink }]}>{label}:</Text>
          <WholeWords
            inset={32}
            accessibilityLanguage={nameLanguage}
            style={[styles.text, styles.name, { color: ink }]}
          >
            {t(`states.${state}`)}
          </WholeWords>
          <SmallButton name={`${t("stateChoice.change")}, ${label}`} onPress={open}>
            {t("stateChoice.change")}
          </SmallButton>
        </View>
      ) : (
        <View>
          <Text style={[styles.label, { color: ink }]}>{label}</Text>
          <Text style={[styles.text, { color: muted }]}>{t("stateChoice.hint")}</Text>
          <Pressable
            role="button"
            onPress={open}
            style={({ pressed }) => [
              styles.select,
              { backgroundColor: card, borderColor: muted },
              pressed && styles.pressed,
            ]}
          >
            <WholeWords inset={100} style={[styles.text, styles.value, { color: ink }]}>
              {t("stateChoice.none")}
            </WholeWords>
            <Svg width={12} height={8} viewBox="0 0 12 8">
              <Path d="m1 1.5 5 5 5-5" fill="none" stroke={ink} strokeWidth={2} />
            </Svg>
          </Pressable>
        </View>
      )}
      {isOpen && (
        <ChoiceSheet
          heading={label}
          options={STATE_CODES.map((code) => ({
            value: code,
            label: t(`states.${code}`),
            language: nameLanguage,
          })).sort((a, b) => a.label.localeCompare(b.label, language))}
          value={state}
          onChoose={(code) => {
            chooseState(code);
            setOpen(false);
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: 6 },
  text: { fontSize: 16, lineHeight: 24 },
  name: { marginRight: 10, fontWeight: "700" },
  label: { fontSize: 18, lineHeight: 26, fontWeight: "700" },
  select: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 2,
    borderRadius: 12,
  },
  value: { flex: 1 },
  pressed: { opacity: 0.6 },
});
