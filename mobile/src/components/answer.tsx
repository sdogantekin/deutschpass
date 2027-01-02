import type { Ref } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import type { Mark } from "../../../src/citizenship/mark";
import type { Question } from "../../../src/citizenship/question";
import { translationOf } from "../../../src/citizenship/translation";
import { useT } from "../../../src/i18n";
import type { Language } from "../../../src/i18n/language";
import { useTheme } from "../theme";
import { MarkIcon } from "./mark-icon";
import { RadioMark } from "./radio-mark";
import { Text, WholeWords } from "./text";

type Props = {
  answer: Question["answers"][number];
  translateTo: Language | null;
};

const BORDER = 2;

/**
 * An answer to tap. "checked": it can still be changed. The button lies below the texts
 * and is as large as the box. Its name is only the German text, because an iPhone reads
 * each element in one language. The translation is read after it.
 */
export function AnswerButton({
  answer,
  translateTo,
  checked,
  onChoose,
}: Props & { checked?: boolean; onChoose: () => void }) {
  const { card, muted, ink, link } = useTheme();
  const isRadio = checked !== undefined;

  return (
    <View style={styles.box}>
      <Pressable
        role={isRadio ? "radio" : "button"}
        aria-checked={checked}
        aria-label={answer.de}
        accessibilityLanguage="de"
        onPress={onChoose}
        style={({ pressed }) => [
          StyleSheet.absoluteFill,
          styles.button,
          { backgroundColor: card, borderColor: muted },
          pressed && { borderColor: ink, borderWidth: 2 * BORDER },
          checked && { borderColor: link, borderWidth: 2 * BORDER },
        ]}
      />
      <View pointerEvents="none" style={styles.content}>
        {isRadio && <RadioMark checked={checked} />}
        <View style={styles.texts}>
          <View aria-hidden>
            <German answer={answer} inset={isRadio ? 100 : 68} />
          </View>
          <Translation answer={answer} translateTo={translateTo} />
        </View>
      </View>
    </View>
  );
}

/** An answer once the solution is shown. */
export function ShownAnswer({
  ref,
  answer,
  translateTo,
  mark,
}: Props & { ref?: Ref<View>; mark?: Mark }) {
  const t = useT();
  const theme = useTheme();
  const isWrong = mark === "yourAnswerWrong";
  const color = isWrong ? theme.wrong : theme.correct;

  return (
    <View
      ref={ref}
      style={[
        styles.box,
        styles.shown,
        { backgroundColor: theme.card, borderColor: mark ? color : theme.line },
      ]}
    >
      {mark && (
        <View style={styles.mark}>
          <MarkIcon isWrong={isWrong} color={color} />
          <WholeWords inset={96} style={[styles.text, styles.bold, styles.markText, { color }]}>
            {t(`question.${mark}`)}
          </WholeWords>
        </View>
      )}
      <German answer={answer} inset={68} isBold={!!mark} />
      <Translation answer={answer} translateTo={translateTo} />
    </View>
  );
}

function German({
  answer,
  inset,
  isBold = false,
}: {
  answer: Props["answer"];
  inset: number;
  isBold?: boolean;
}) {
  const { ink } = useTheme();

  return (
    <WholeWords
      inset={inset}
      accessibilityLanguage="de"
      style={[styles.text, isBold && styles.bold, { color: ink }]}
    >
      {answer.de}
    </WholeWords>
  );
}

function Translation({ answer, translateTo }: Props) {
  const { muted } = useTheme();
  const translation = translationOf(answer, translateTo);
  if (!translateTo || !translation) return null;

  return (
    <Text
      accessibilityLanguage={translateTo}
      android_hyphenationFrequency="full"
      style={[styles.text, styles.translation, { color: muted }]}
    >
      {translation}
    </Text>
  );
}

const styles = StyleSheet.create({
  box: { minHeight: 48, justifyContent: "center", borderRadius: 12 },
  button: { borderWidth: BORDER, borderRadius: 12 },
  content: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16 + BORDER,
    paddingVertical: 12 + BORDER,
  },
  shown: { paddingHorizontal: 16, paddingVertical: 12, borderWidth: BORDER },
  texts: { flex: 1 },
  text: { fontSize: 16, lineHeight: 24 },
  bold: { fontWeight: "700" },
  translation: { marginTop: 4 },
  mark: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 },
  markText: { flex: 1 },
});
